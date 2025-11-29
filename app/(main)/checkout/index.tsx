import React, { useEffect, useState } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Button, ButtonText, 
  Spinner, Center, ScrollView as GluestackScrollView , Icon
} from "@gluestack-ui/themed";
import { ScrollView, StatusBar, Alert, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";

// Contexts
import { useCart } from "@/context/cart-context";
import { useUserProfile } from "@/context/user-context";

// APIs
import { createOrder, createOrderItem, applyCouponToOrder } from "@/apis/order";
import { createPayment } from "@/apis/payment";
import { createShipping } from "@/apis/shipping";
import { deleteCartItem } from "@/apis/cart";
import { getVariantById } from "@/apis/variant";
import { getCouponByCondition } from "@/apis/coupon";

// Interfaces
import { IProductVariant } from "@/interfaces/variant";
import { ICoupon } from "@/interfaces/coupon";
import { IProduct } from "@/interfaces/product";
import { IOrderCreate, IOrderItemCreate, IOrderCouponCreate } from "@/interfaces/order";
import { IPaymentCreate } from "@/interfaces/payment";
import { IShippingCreate } from "@/interfaces/shipping";

// Components
import CheckoutDetails from "@/components/checkout/checkoutDetails"; // Bạn cần tạo component này cho RN
import CheckoutForm, { CheckoutFormData } from "@/components/checkout/checkoutForm"; // Bạn cần tạo component này cho RN
import SplashScreen from "@/components/loading";

export default function CheckoutScreen() {
    const router = useRouter();
    const { userProfile } = useUserProfile();
    const { cart, cartItem, voucherCode } = useCart();

    const [data, setData] = useState<CheckoutFormData | null>(null);
    const [coupon, setCoupon] = useState<ICoupon | undefined>();
    const [variantMap, setVariantMap] = useState<Record<string, IProductVariant>>({});
    
    const [cartTotal, setCartTotal] = useState(0);
    const [voucherDiscount, setVoucherDiscount] = useState(0);
    const [totalAfterDiscount, setTotalAfterDiscount] = useState(0);
    const [deliveryOption, setDeliveryOption] = useState<'standard' | 'collect'>('standard');
    
    const [orderId, setOrderId] = useState<string | null>(null);
    const [paymentId, setPaymentId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // --- API Helpers ---

    const fetchCreateOrder = async (orderData: IOrderCreate) => {
        setLoading(true);
        try {
            const response = await createOrder(orderData);
            // Lưu ý: Check lại response trả về string ID hay object { data: ID }
            // Theo yêu cầu: response.data -> response
            const newOrderId = typeof response === 'string' ? response : response.data || response;
            setOrderId(newOrderId);
        } catch (error) {
            console.error('Error creating order:', error);
            Alert.alert("Lỗi", "Không thể tạo đơn hàng");
        } finally {
            setLoading(false);
        }
    };

    const fetchCreateOrderItems = async (orderItemData: IOrderItemCreate) => {
        try {
            await createOrderItem(orderItemData);
        } catch (error) {
            console.error('Error creating order item:', error);
        }
    };

    const fetchApplyCouponToOrder = async (orderCouponData: IOrderCouponCreate) => {
        try {
            await applyCouponToOrder(orderCouponData);
        } catch (error) {
            console.error('Error applying coupon:', error);
        }
    };

    const fetchCreatePayment = async (paymentData: IPaymentCreate) => {
        try {
            const response = await createPayment(paymentData);
            console.log('Payment creation response:', response);
            const pid = typeof response === 'string' ? response?.id : response?.id || response?.id;
            setPaymentId(pid);
        } catch (error) {
            console.error('Error creating payment:', error);
        }
    };

    const fetchCreateShipping = async (shippingData: IShippingCreate) => {
        try {
            await createShipping(shippingData);
        } catch (error) {
            console.error('Error creating shipping:', error);
        }
    };

    const fetchDeleteCartItem = async (cartItemId: string) => {
        try {
            await deleteCartItem(cartItemId);
        } catch (error) {
            console.error('Error deleting cart item:', error);
        }
    };

    const fetchVariant = async (variantId: string) => {
        try {
            const response = await getVariantById(variantId);
            return response.data || response;
        } catch (error) {
            return null;
        }
    };

    const fetchCoupon = async (code: string) => {
        try {
            const response = await getCouponByCondition({ code });
            // response.data -> response
            const coupons = response.data || response;
            if (Array.isArray(coupons) && coupons.length > 0) {
                setCoupon(coupons[0]);
            } else if (coupons && !Array.isArray(coupons)) {
                setCoupon(coupons);
            }
        } catch (error) {
            console.error('Error fetching coupon:', error);
        }
    };

    // --- Logic ---

    const checkCouponValidity = (c: ICoupon) => {
        if (c.expiryDate && new Date(c.expiryDate) < new Date()) return false;
        return true;
    };

    const handleSubmit = async (formData: CheckoutFormData) => {
        setData(formData);
        if (!userProfile?.id) {
            Alert.alert("Lỗi", "Vui lòng đăng nhập để thanh toán");
            return;
        }

        const orderData: IOrderCreate = {
            totalAmount: cartTotal,
            userId: userProfile.id,
            shippingAddressId: formData.addressId || 'collect_in_store',
        };
        
        await fetchCreateOrder(orderData);
    };

    const handleDeliveryOptionChange = (option: 'standard' | 'collect') => {
        setDeliveryOption(option);
    };

    // --- Effects ---

    // 1. Load Voucher
    useEffect(() => {
        if (voucherCode) fetchCoupon(voucherCode);
        else setCoupon(undefined);
    }, [voucherCode]);

    // 2. Load Variants info
    useEffect(() => {
        const loadVariants = async () => {
            if (cartItem && cartItem.length > 0) {
                const newMap: Record<string, IProductVariant> = {};
                await Promise.all(cartItem.map(async (item) => {
                    const v = await fetchVariant(item.variantId);
                    if (v) newMap[item.variantId] = v;
                }));
                setVariantMap(newMap);
            }
        };
        loadVariants();
    }, [cartItem]);

    // 3. Calculate Total
    useEffect(() => {
        if (!cartItem || Object.keys(variantMap).length === 0) {
            setCartTotal(0);
            return;
        }
        
        const total = cartItem.reduce((acc, item) => {
            const v = variantMap[item.variantId];
            if (v && v.product) {
                const price = (v.product as IProduct).price;
                return acc + (price * item.quantity);
            }
            return acc;
        }, 0);
        
        setCartTotal(total);
   }, [cartItem, variantMap]);

    // 4. Calculate Discount & Final Price
    useEffect(() => {
        let discount = 0;
        const deliveryFee = deliveryOption === 'standard' ? 60000 : 0;

        if (coupon && checkCouponValidity(coupon)) {
            if (coupon.type === 'percentage') {
                discount = (cartTotal * coupon.discountValue) / 100;
                if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
            } else {
                discount = coupon.discountValue;
            }
        }

        setVoucherDiscount(discount);
        setTotalAfterDiscount(Math.max(0, cartTotal + deliveryFee - discount));
    }, [coupon, cartTotal, deliveryOption]);

    // 5. Handle Order Process (After Order Created)
    useEffect(() => {
        const processOrder = async () => {
            if (orderId && cartItem && data) {
                setLoading(true);
                try {
                    // 5.1 Create Order Items & Remove from Cart
                    for (const item of cartItem) {
                        const productPrice = variantMap[item.variantId]?.product 
                            ? (variantMap[item.variantId].product as IProduct).price 
                            : 0;
                            
                        const orderItemData: IOrderItemCreate = {
                            orderId: orderId,
                            variantId: item.variantId,
                            quantity: item.quantity,
                            priceAtPurchase: productPrice,
                        };
                        
                        await fetchCreateOrderItems(orderItemData);
                        await fetchDeleteCartItem(item.id);
                    }

                    // 5.2 Apply Coupon
                    if (coupon) {
                        const orderCouponData: IOrderCouponCreate = {
                            orderId: orderId,
                            couponId: coupon.id,
                            discountApplied: voucherDiscount,
                        };
                        await fetchApplyCouponToOrder(orderCouponData);
                    }

                    // 5.3 Create Payment
                    // Lưu ý: Payment có thể trả về URL để redirect (VNPAY/Momo)
                    const paymentData: IPaymentCreate = {
                        method: 'cod', // Hoặc lấy từ form data
                        amount: totalAfterDiscount,
                        orderId: orderId,
                    };
                    await fetchCreatePayment(paymentData);

                    // 5.4 Create Shipping
                    if (data.deliveryOption === 'standard') {
                        const shippingData: IShippingCreate = {
                            carrier: 'Standard Carrier',
                            trackingNumber: 'TRACK' + Math.floor(Math.random() * 1000000).toString(),
                            shippingCost: 60000,
                            orderId: orderId,
                        };
                        await fetchCreateShipping(shippingData);
                    }

                } catch (e) {
                    console.error(e);
                    Alert.alert("Lỗi", "Có lỗi xảy ra trong quá trình xử lý đơn hàng");
                } finally {
                    setLoading(false);
                }
            }
        };

        processOrder();
    }, [orderId]); // Chạy khi có OrderID mới

    // 6. Redirect to Payment / Result
    useEffect(() => {
        console.log('Redirecting to payment with ID:', paymentId);
        if (paymentId) {
            router.push(`/payment/${paymentId}`);
        }
    }, [paymentId]);

    if (loading) return <SplashScreen />;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
            <StatusBar barStyle="dark-content" />
            
            <HStack alignItems="center" space="md" borderBottomWidth={1} borderColor="$coolGray100" px="$4" py="$3">
                <TouchableOpacity onPress={() => router.back()}>
                    <Icon as={ChevronLeft} size="xl" color="$black" />
                </TouchableOpacity>
                <Heading size="lg">Thanh toán</Heading>
            </HStack>

            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                <VStack space="xl" p="$4">
                    
                    {/* 1. Form Địa chỉ & Vận chuyển */}
                    <CheckoutForm 
                        onSubmit={handleSubmit} 
                        onChangeDeliveryOption={handleDeliveryOptionChange}
                        initialDeliveryOption={deliveryOption}
                        isLoading={loading}
                    />

                    {/* 2. Thông tin đơn hàng (Order Summary) */}
                    <CheckoutDetails 
                        cartTotal={cartTotal}
                        deliveryFee={deliveryOption === 'standard' ? 60000 : 0}
                        voucherDiscount={voucherDiscount}
                        totalAfterDiscount={totalAfterDiscount}
                        cartItem={cartItem}
                        variantMap={variantMap}
                    />

                </VStack>
            </ScrollView>
        </SafeAreaView>
    );
}
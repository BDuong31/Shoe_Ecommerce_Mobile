import React, { useState, useEffect, useMemo } from 'react';
import { Alert, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Box,
  Text,
  VStack,
  HStack,
  Heading,
  Icon,
  Image,
  Divider,
  Button,
  ButtonText,
  ButtonSpinner,
  Center,
  Spinner,
  Pressable
} from '@gluestack-ui/themed';
import { 
  ChevronLeft, 
  ClipboardList, 
  CreditCard, 
  Truck, 
  Star, 
  MapPin, 
  User, 
  Mail, 
  Phone,
  Package
} from 'lucide-react-native';
import { router, useLocalSearchParams } from "expo-router";

// Import API
import { getOrderById, getOrderCoupon, getOrderItemsByOrderId } from '@/apis/order';
import { getPaymentByOrderId } from '@/apis/payment';
import { getAddressById } from '@/apis/address';
import { getVariantById } from '@/apis/variant';

// Import Context
import { useUserProfile } from '@/context/user-context';

// Import Interfaces
import { IOrder, IOrderCoupon, IOrderItem } from '@/interfaces/order';
import { IPayment } from '@/interfaces/payment';
import { IAddress } from '@/interfaces/address';
import { IProductVariant } from '@/interfaces/variant';

// Loading Component
import SplashScreen from '@/components/loading'; // Assuming mobile compatible
import { IConditionalImage, IImage } from '@/interfaces/image';
import { getImages } from '@/apis/image';
// --- Constants & Helpers ---

const stepsToAddress = [
  { name: 'Order Placed', icon: ClipboardList },
  { name: 'Payment Confirmed', icon: CreditCard },
  { name: 'Shipped Out', icon: Truck },
  { name: 'Completed', icon: Star },
];

const stepsToCollection = [
  { name: 'Order Placed', icon: ClipboardList },
  { name: 'Payment Confirmed', icon: CreditCard },
  { name: 'Completed', icon: Star },
];

const orderStatusesToAddress = ['Processing', 'Shipped', 'Delivered', 'Completed', 'Canceled'];
const orderStatusesCollection = ['Processing', 'Completed', 'Canceled'];

const OrderItemRow = ({ item, variant }: { item: IOrderItem, variant?: IProductVariant }) => {
    const [images, setImages] = useState<IImage | null>(null);

    const fetchImages = async () => {
        try {
            const dto: IConditionalImage = {
                refId: variant?.productId,
                type: 'product',
                isMain: true,
            };
            const res = await getImages(dto);
            console.log('Fetched images for order item:', res);
            if (res && res.length > 0) {
                setImages(res[0]);
            }
        } catch (e) {
            console.error('Error fetching images for order item', e);
        }
    };

    useEffect(() => {
        fetchImages();
    }, [variant?.productId]);

    return (
    <HStack space="md" alignItems="flex-start" mb="$4">
        <Box bg="$coolGray100" borderRadius="$md" p="$2">
            {images ? (
                <Image 
                    source={{ uri: images.url }} 
                    alt={variant?.product?.productName || 'Product Image'} 
                    size="sm" 
                    borderRadius="$xs" 
                    resizeMode="cover"
                />
            ) : (
                <Icon as={Package} size="xl" color="$coolGray400"/>
            )}
        </Box>
        <VStack flex={1}>
            <Text fontWeight="$bold" color="$coolGray900" numberOfLines={2}>{variant?.product?.productName}</Text>
            <Text size="xs" color="$coolGray500" mt="$1">{variant?.name || 'Standard'}</Text>
            <HStack justifyContent="space-between" mt="$2" alignItems="center">
                <Text size="sm" color="$coolGray600">Qty: {item.quantity}</Text>
                <Text fontWeight="$bold" color="$coolGray900">${variant?.product?.price}</Text>
            </HStack>
        </VStack>
    </HStack>
    )
};

const InfoRow = ({ label, value }: { label: string, value?: string }) => (
    <HStack justifyContent="space-between" mb="$2">
        <Text color="$coolGray500" size="sm">{label}</Text>
        <Text color="$coolGray900" size="sm" fontWeight="$medium" flex={1} textAlign="right" numberOfLines={1}>{value || '-'}</Text>
    </HStack>
);

const PriceRow = ({ label, value, isBold = false, color = "$coolGray900" }: { label: string, value: string, isBold?: boolean, color?: string }) => (
    <HStack justifyContent="space-between" mb="$2">
        <Text color="$coolGray500" size="sm">{label}</Text>
        <Text color={color} size={isBold ? "lg" : "sm"} fontWeight={isBold ? "$bold" : "$medium"}>{value}</Text>
    </HStack>
);

export default function PurchaseDetailView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { userProfile } = useUserProfile();

  const [order, setOrder] = useState<IOrder | null>(null);
  const [orderCoupon, setOrderCoupon] = useState<IOrderCoupon | null>(null);
  const [orderItems, setOrderItems] = useState<IOrderItem[]>([]);
  const [variantMap, setVariantMap] = useState<Map<string, IProductVariant>>(new Map());
  const [payment, setPayment] = useState<IPayment | null>(null);
  const [stepsOrder, setStepsOrder] = useState(stepsToAddress);
  const [isAddress, setIsAddress] = useState<boolean>(true);
  const [address, setAddress] = useState<IAddress | null>(null);

  const [total, setTotal] = useState<number>(0);
  const [discount, setDiscount] = useState<number>(0);
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [totalPayment, setTotalPayment] = useState<number>(0);
  
  const [loading, setLoading] = useState<boolean>(true);

  // --- API Fetching ---

  const fetchData = async () => {
    if (!id) return;
    setLoading(true);
    try {
        const orderRes = await getOrderById(id);
        setOrder(orderRes);

        const paymentRes = await getPaymentByOrderId(id);
        if (paymentRes && paymentRes.length > 0) {
            setPayment(paymentRes[0]);
        }

        const couponRes = await getOrderCoupon(id);
        setOrderCoupon(couponRes);

    } catch (error) {
        console.error('Error fetching order details:', error);
    } finally {
        setLoading(false);
    }
  };

  const fetchItemsAndVariants = async (orderId: string) => {
      try {
          const itemsRes = await getOrderItemsByOrderId(orderId);
          setOrderItems(itemsRes);
          
          // Fetch variants for all items
          const newVariantMap = new Map<string, IProductVariant>();
          await Promise.all(itemsRes.map(async (item: IOrderItem) => {
              try {
                  const variantRes = await getVariantById(item.variantId);
                  newVariantMap.set(item.variantId, variantRes);
              } catch (e) { console.error('Error variant', e); }
          }));
          setVariantMap(newVariantMap);
      } catch (error) {
          console.error('Error fetching items:', error);
      }
  };

  const fetchAddressData = async (addressId: string) => {
      try {
          const res = await getAddressById(addressId);
          setAddress(res);
      } catch (e) { console.error('Error fetching address', e); }
  };

  // --- Effects ---

  useEffect(() => {
      fetchData();
  }, [id]);

  useEffect(() => {
    if (order) {
        // Handle Address vs Collection logic
        if (order.shippingAddressId === 'collect_in_store') {
            setIsAddress(false);
            setStepsOrder(stepsToCollection);
        } else {
            setIsAddress(true);
            setStepsOrder(stepsToAddress);
            if (order.shippingAddressId) {
                fetchAddressData(order.shippingAddressId);
            }
        }
        
        // Fetch Items
        fetchItemsAndVariants(order.id);
        
        // Calculations
        setTotal(order.totalAmount ?? 0);
        
        const fee = order.shippingAddressId === 'collect_in_store' ? 0 : 60000;
        setDeliveryFee(fee);

        // Coupon effect handled in separate effect or here is fine, 
        // but need orderCoupon state which might be set later. 
        // Putting calculation in a separate effect dependent on order/coupon/address is safer.
    }
  }, [order]);

  useEffect(() => {
      if (order) {
          const currentDiscount = orderCoupon?.discountApplied ?? 0;
          setDiscount(currentDiscount);
          
          let finalTotal = (order.totalAmount ?? 0) - currentDiscount;
          if (order.shippingAddressId !== 'collect_in_store') {
              finalTotal += 60000;
          }
          setTotalPayment(finalTotal);
      }
  }, [order, orderCoupon]);


  // --- Helper Logic ---

  const currentStep = useMemo(() => {
    if (!order) return 0;
    // Note: React Native step logic slightly simplified to avoid complexity if payment is missing initially
    const statusArray = isAddress ? orderStatusesToAddress : orderStatusesCollection;
    let index = statusArray.indexOf(order.status);
    
    // Logic from web: if payment success & processing -> step 1 (Payment Confirmed)
    if (payment?.status === 'success' && order.status === 'Processing') {
        return index + 1; 
    }
    return index;
  }, [order, payment, isAddress]);

  const getPaymentMethodText = (method?: string) => {
      switch(method) {
          case 'cod': return 'Cash on Delivery';
          case 'vnpay-VNPAYQR': return 'VNPay QR';
          case 'vnpay-VNBANK': return 'VNPay Bank';
          case 'vnpay-INTCARD': return 'International Card';
          case 'momo-captureWallet': return 'MoMo Wallet';
          case 'zalopay-qr': return 'ZaloPay QR';
          default: return method || 'Unknown';
      }
  };

  const getPaymentStatusText = (status?: string) => {
      switch(status) {
          case 'success': return 'Successful';
          case 'pending': return 'Waiting for Payment';
          case 'failed': return 'Failed';
          default: return status || '';
      }
  };


  if (loading && !order) {
      return <SplashScreen />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <Box flex={1} bg="$coolGray100">
        
        <HStack px="$4" py="$3" alignItems="center" bg="$white" borderBottomWidth={1} borderColor="$coolGray200">
          <TouchableOpacity onPress={() => router.back()}>
            <Icon as={ChevronLeft} size="xl" color="$coolGray900" />
          </TouchableOpacity>
          <VStack ml="$4" flex={1}>
             <Heading fontSize="$lg" color="$coolGray900" numberOfLines={1}>
               {order?.status || 'Order Details'}
             </Heading>
             <Text size="xs" color="$coolGray500">ID: {order?.id?.slice(0,12)}...</Text>
          </VStack>
        </HStack>

        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
            
            <Box bg="$white" p="$4" mb="$3">
                <HStack justifyContent="space-between" alignItems="center" px="$2">
                    {stepsOrder.map((step, index) => {
                        const isCompleted = index <= currentStep;
                        const isLastStep = index === stepsOrder.length - 1;
                        const iconColor = isCompleted ? "$green" : "$coolGray300";
                        const lineColor = index < currentStep ? "$green" : "$coolGray200";

                        return (
                            <React.Fragment key={step.name}>
                                <VStack alignItems="center" style={{ width: 60 }}>
                                    <Box 
                                        w={32} h={32} 
                                        borderRadius="$full" 
                                        bg={isCompleted ? "$green100" : "$coolGray100"} 
                                        borderColor={iconColor}
                                        borderWidth={2}
                                        alignItems="center" 
                                        justifyContent="center"
                                        mb="$1"
                                    >
                                        <Icon as={step.icon} size="sm" color={iconColor} />
                                    </Box>
                                    <Text 
                                        size="2xs" 
                                        textAlign="center" 
                                        color={isCompleted ? "$coolGray900" : "$coolGray400"}
                                        numberOfLines={1}
                                    >
                                        {step.name}
                                    </Text>
                                </VStack>
                                {!isLastStep && (
                                    <Box flex={1} h={2} bg={lineColor} mt={-24} mx={-14} zIndex={1} />
                                )}
                            </React.Fragment>
                        );
                    })}
                </HStack>
            </Box>

            {/* Order Items */}
            <Box bg="$white" p="$4" mb="$3">
                <Heading size="sm" mb="$3">Order Items</Heading>
                {orderItems.map((item) => (
                    <React.Fragment key={item.variantId}>
                        <OrderItemRow item={item} variant={variantMap.get(item.variantId)} />
                        <Divider mb="$3" />
                    </React.Fragment>
                ))}
            </Box>

            <Box bg="$white" p="$4" mb="$3">
                <VStack space="xl">
                    {/* Recipient */}
                    <VStack>
                        <HStack alignItems="center" space="sm" mb="$2">
                            <Icon as={User} size="sm" color="$coolGray500"/>
                            <Heading size="sm">Recipient Info</Heading>
                        </HStack>
                        <InfoRow label="Name" value={userProfile?.fullName} />
                        <InfoRow label="Email" value={userProfile?.email} />
                        <InfoRow label="Phone" value={userProfile?.phone} />
                    </VStack>
                    
                    <Divider />

                    {/* Shipping Address */}
                    {isAddress && address && (
                         <VStack>
                            <HStack alignItems="center" space="sm" mb="$2">
                                <Icon as={MapPin} size="sm" color="$coolGray500"/>
                                <Heading size="sm">Shipping Address</Heading>
                            </HStack>
                            <Text color="$coolGray900" fontWeight="$bold">{address.fullName}</Text>
                            <Text color="$coolGray600">{address.phone}</Text>
                            <Text color="$coolGray600">{address.streetAdress}, {address.cityProvince}</Text>
                         </VStack>
                    )}
                </VStack>
            </Box>

            {/* Payment Details */}
            <Box bg="$white" p="$4" mb="$3">
                <Heading size="sm" mb="$3">Payment Details</Heading>
                
                <PriceRow label="Subtotal" value={`$${total.toFixed(2)}`} />
                <PriceRow label="Delivery Fee" value={deliveryFee === 0 ? "Free" : `$${deliveryFee.toFixed(2)}`} />
                <PriceRow label="Discount" value={discount === 0 ? "-" : `-$${discount.toFixed(2)}`} />
                
                <Divider my="$2"/>
                
                <PriceRow label="Total Payment" value={`$${totalPayment.toFixed(2)}`} isBold color="$black"/>
                
                <Divider my="$2"/>

                <InfoRow label="Method" value={getPaymentMethodText(payment?.method)} />
                <HStack justifyContent="space-between">
                    <Text color="$coolGray500" size="sm">Status</Text>
                    <Text 
                        color={payment?.status === 'success' ? '$green600' : payment?.status === 'failed' ? '$red600' : '$orange600'} 
                        size="sm" 
                        fontWeight="$bold"
                    >
                        {getPaymentStatusText(payment?.status)}
                    </Text>
                </HStack>
            </Box>
            
            {/* Actions */}
            <Box px="$4">
                {payment && (payment.status === 'failed' || payment.status === 'pending') && payment.method !== 'cod' && order?.status !== 'Canceled' && (
                    <Button 
                        variant="outline" 
                        action="primary" 
                        borderColor="$blue600" 
                        onPress={() => router.push(`/payment/${payment.id}`)}
                        mb="$4"
                    >
                        <ButtonText color="$blue600">Retry Payment</ButtonText>
                    </Button>
                )}

                {order?.status === 'Completed' && (
                    <Button 
                        variant="outline" 
                        action="negative" 
                        borderColor="$red600"
                        onPress={() => Alert.alert("Refund", "Cancellation and Refund Process Initiated")}
                    >
                        <ButtonText color="$red600">Cancel and Refund</ButtonText>
                    </Button>
                )}
            </Box>

        </ScrollView>
      </Box>
    </SafeAreaView>
  );
}
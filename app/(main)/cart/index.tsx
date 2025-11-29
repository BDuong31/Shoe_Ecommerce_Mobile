import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { 
  Box, VStack, HStack, Heading, Text, Pressable, Icon, Spinner, Center,
  Modal, ModalBackdrop, ModalContent, ModalHeader, ModalCloseButton, ModalBody,
  Input, InputField, ScrollView as GluestackScrollView, Button, ButtonText, useToast
} from "@gluestack-ui/themed";
import { FlatList, ScrollView, RefreshControl, StatusBar, Dimensions, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ChevronLeft, X, Check, Tag, ShoppingBag } from "lucide-react-native";

// APIs & Contexts
import { useCart } from "@/context/cart-context";
import { useUserProfile } from "@/context/user-context";
import { getVariantById, getVariants } from "@/apis/variant";
import { getProducts } from "@/apis/product";
import { getCouponByCondition, getCouponById, getCoupons } from "@/apis/coupon";
import { getUserCoupons } from "@/apis/user";

// Interfaces
import { IProductVariant } from "@/interfaces/variant";
import { IProduct, IProductDetails } from "@/interfaces/product";
import { ICoupon } from "@/interfaces/coupon";
import { IUserCoupon } from "@/interfaces/user";

// Components
import { ProductCard } from "@/components/product/ProductCard";
import CartItem from "@/components/cart/CartItem"; 
import SplashScreen from "@/components/loading";

export default function CartScreen() {
    const { cart, cartItem, voucherCode, applyVoucher, clearVoucher } = useCart();
    const { userProfile } = useUserProfile();

    // Data States
    const [relatedProducts, setRelatedProducts] = useState<IProductDetails[]>([]);
    const [variants, setVariants] = useState<IProductVariant[]>([]); // List tất cả biến thể để đổi size/màu
    const [products, setProducts] = useState<IProduct[]>([]); // List thông tin product gốc
    const [variantMap, setVariantMap] = useState<Record<string, IProductVariant>>({}); // Map chi tiết variant hiện tại
    
    // Voucher States
    const [voucherDiscount, setVoucherDiscount] = useState(0);
    const [code, setCode] = useState<string>('');
    const [coupon, setCoupon] = useState<ICoupon[] | null>(null);
    const [userCoupons, setUserCoupons] = useState<IUserCoupon[]>([]);
    const [couponList, setCouponList] = useState<ICoupon[]>([]);
    const [showVoucherModal, setShowVoucherModal] = useState(false);

    // UI States
    const [cartTotal, setCartTotal] = useState(0);
    const [totalAfterDiscount, setTotalAfterDiscount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // --- API CALLS ---

    const fetchVariants = async (variantId: string) => {
        try {
            const response = await getVariantById(variantId);
            return response;
        } catch (error) {
            console.error('Error fetching variant by ID:', error);
            return null;
        }
    };

    const fetchVariantByProductId = async (productId: string) => {
        try {
            const response = await getVariants(productId);
            return response;
        } catch (error) {
            console.error('Error fetching variants by product ID:', error);
            return [];
        }
    };

    const fetchRelatedProducts = async () => {
        try {
            const response = await getProducts();
            setRelatedProducts(response || []);
        } catch (error) {
            console.error('Error fetching related products:', error);
        }
    };

    const fetchUserCouponsData = async () => {
        try {
            const response = await getUserCoupons();
            setUserCoupons(response || []);
        } catch (error) {
            console.error('Error user coupons:', error);
        }
    };

    const fetchCouponData = async (codeToCheck: string) => {
        try {
            const response = await getCouponByCondition({ code: codeToCheck });
            setCoupon(response);
        } catch (error) {
            console.error('Error fetching coupon:', error);
            setCoupon(null);
        }
    };

    const fetchCouponList = async (couponId: string) => {
        try {
            const response = await getCouponById(couponId);
            return response;
        } catch (error) {
            console.error('Error fetching coupon list:', error);
        }
    }

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await fetchRelatedProducts();
            await fetchUserCouponsData();
            setLoading(false);
        };
        init();
    }, []);

    useEffect(() => {
        const loadCouponList = async () => {
            const loaded: ICoupon[] = [];
            for (const uc of userCoupons) {
                try {
                    const res = await fetchCouponList(uc.couponId);
                    console.log('Fetched coupon for ID', uc.couponId, res);
                    if (res) loaded.push(res);
                } catch (e) {}
            }

            console.log('Loaded Coupons:', loaded);
            setCouponList(loaded);
        };
        if (userCoupons.length > 0) loadCouponList();

        console.log('User Coupons Updated:', userCoupons);
        console.log('Coupon List Updated:', couponList);
    }, [userCoupons, cartItem]);

    useEffect(() => {
        const loadCartDetails = async () => {
            if (cartItem && cartItem.length > 0) {
                const newMap: Record<string, IProductVariant> = {};
                
                await Promise.all(cartItem.map(async (item) => {
                    if (!variantMap[item.variantId]) {
                        const v = await fetchVariants(item.variantId);
                        if (v) newMap[item.variantId] = v;
                    }
                }));

                if (Object.keys(newMap).length > 0) {
                    setVariantMap(prev => ({...prev, ...newMap}));
                }
            }
        };
        loadCartDetails();
    }, [cartItem]);

    useEffect(() => {
        if (cartItem && Object.keys(variantMap).length > 0) {
            const prods = cartItem.map(item => {
                const v = variantMap[item.variantId];
                return v?.product ?? null;
            }).filter((p): p is IProduct => p !== null);
            
            const uniqueProds = Array.from(new Map(prods.map(p => [p.id, p])).values());
            setProducts(uniqueProds);

            uniqueProds.forEach(async (p) => {
                const prodVariants = await fetchVariantByProductId(p.id);
                setVariants(prev => {
                    const existingIds = new Set(prev.map(v => v.id));
                    const newVars = prodVariants.filter((v: IProductVariant) => !existingIds.has(v.id));
                    return [...prev, ...newVars];
                });
            });
        }
    }, [cartItem, variantMap]);

    useEffect(() => {
        const loadCoupons = async () => {
            const loaded: ICoupon[] = [];
            for (const uc of userCoupons) {
                try {
                    const res = await getCouponById(uc.couponId);
                    if (res.data) loaded.push(res.data);
                } catch (e) {}
            }
            setCouponList(loaded);
        };
        if (userCoupons.length > 0) loadCoupons();
    }, [userCoupons]);

    useEffect(() => {
        if (!cartItem || !variantMap) {
            setCartTotal(0);
            return;
        }

        const total = cartItem.reduce((acc, item) => {
            const v = variantMap[item.variantId];
            const price = v?.product?.salePrice || v?.product?.price || 0;
            return acc + (price * item.quantity);
        }, 0);
        
        setCartTotal(total);
    }, [cartItem, variantMap]);

    useEffect(() => {
        if (voucherCode) {
            setCode(voucherCode);
            fetchCouponData(voucherCode);
        } else {
            setCode('');
            setCoupon(null);
        }
    }, [voucherCode]);

    useEffect(() => {
        if (coupon && coupon.length > 0) {
            const c = coupon[0];
            const currentDate = new Date();
            const isExpired = c.expiryDate && new Date(c.expiryDate) < currentDate;
            
            if (!isExpired) {
                let discount = 0;
                // Min spend check
                if (c.minSpend && cartTotal < c.minSpend) {
                    setVoucherDiscount(0);
                    setTotalAfterDiscount(cartTotal);
                    return;
                }

                if (c.type === 'percentage') {
                    discount = (cartTotal * c.discountValue) / 100;
                    if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
                } else if (c.type === 'fixed') {
                    discount = c.discountValue;
                }
                
                setVoucherDiscount(discount);
                setTotalAfterDiscount(Math.max(0, cartTotal - discount));
                return;
            }
        }
        setVoucherDiscount(0);
        setTotalAfterDiscount(cartTotal);
    }, [coupon, cartTotal]);

    const handleApplyVoucher = async () => {
        if (!code.trim()) return;
        setLoading(true);
        try {
            const res = await getCouponByCondition({ code: code.trim() });
            const c = res.data?.[0];
            
            if (c && (!c.expiryDate || new Date(c.expiryDate) >= new Date())) {
                await applyVoucher(code.trim());
                setShowVoucherModal(false);
            } else {
                alert("Mã giảm giá không hợp lệ hoặc đã hết hạn");
                await clearVoucher();
            }
        } catch (e) {
            alert("Lỗi áp dụng mã giảm giá");
        } finally {
            setLoading(false);
        }
    };

    const handleSelectVoucher = async (selectedCode: string) => {
        setCode(selectedCode);
        await applyVoucher(selectedCode);
        setShowVoucherModal(false);
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchRelatedProducts();
        // refresh cart context logic handled by context itself usually
        setRefreshing(false);
    }, []);

    if (loading) return <SplashScreen />;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }} edges={['top', 'left', 'right']}>
            <StatusBar barStyle="dark-content" />
            
            <HStack px="$4" py="$3" alignItems="center" bg="$white" borderBottomWidth={1} borderColor="$coolGray200">
                <TouchableOpacity onPress={() => router.back()}>
                    <Icon as={ChevronLeft} size="xl" color="$black"/>
                </TouchableOpacity>
                <Heading size="lg" ml="$4">Giỏ hàng ({cart?.totalItem || 0})</Heading>
            </HStack>

            <ScrollView 
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh}/>}
                contentContainerStyle={{ paddingBottom: 20 }}
            >
                <VStack space="md" p="$4">
                    {cartItem && cartItem.length > 0 ? (
                        cartItem.map((item, idx) => (
                            <CartItem 
                                key={idx} 
                                item={item} 
                                type="cart"
                                variant={variantMap[item.variantId]} 
                                variantList={variants} // Truyền list variants để CartItem xử lý đổi màu/size
                            />
                        ))
                    ) : (
                        <Center py="$10">
                            <Icon as={ShoppingBag} size="4xl" color="$coolGray300" mb="$4"/>
                            <Text color="$coolGray500">Giỏ hàng của bạn đang trống</Text>
                            <Pressable mt="$4" onPress={() => router.push('/(main)/shop')}>
                                <Text color="$blue600" fontWeight="bold">Tiếp tục mua sắm</Text>
                            </Pressable>
                        </Center>
                    )}
                </VStack>

                {cartItem && cartItem.length > 0 && (
                    <Box bg="$white" p="$4" mt="$2">
                        <Pressable 
                            onPress={() => setShowVoucherModal(true)}
                            flexDirection="row" 
                            justifyContent="space-between" 
                            alignItems="center"
                            bg="$coolGray50" p="$3" borderRadius="$lg" borderWidth={1} borderColor="$coolGray200"
                        >
                            <HStack space="sm" alignItems="center">
                                <Icon as={Tag} color="$orange500" size="sm" />
                                <Text fontWeight="bold" color="$coolGray800">
                                    {voucherCode ? `Mã: ${voucherCode}` : "Chọn hoặc nhập mã khuyến mãi"}
                                </Text>
                            </HStack>
                            
                            {voucherCode ? (
                                <Pressable onPress={(e) => { e.stopPropagation(); clearVoucher(); setCode(''); }}>
                                    <Icon as={X} color="$red500" size="sm" />
                                </Pressable>
                            ) : (
                                <Text color="$blue600" size="sm" fontWeight="bold">Chọn</Text>
                            )}
                        </Pressable>
                    </Box>
                )}

                {cartItem && cartItem.length > 0 && (
                    <Box bg="$white" p="$4" mt="$2">
                        <Heading size="md" mb="$3">Chi tiết thanh toán</Heading>
                        <VStack space="sm">
                            <HStack justifyContent="space-between">
                                <Text color="$coolGray500">Tổng tiền hàng</Text>
                                <Text fontWeight="bold">${cartTotal.toLocaleString()}</Text>
                            </HStack>
                            <HStack justifyContent="space-between">
                                <Text color="$coolGray500">Phí vận chuyển</Text>
                                <Text fontWeight="bold">$0</Text>
                            </HStack>
                            <HStack justifyContent="space-between">
                                <Text color="$coolGray500">Giảm giá</Text>
                                <Text fontWeight="bold" color="$green600">
                                    {voucherDiscount > 0 ? `-$${voucherDiscount.toLocaleString()}` : '$0'}
                                </Text>
                            </HStack>
                            <Box h={1} bg="$coolGray100" my="$2" />
                            <HStack justifyContent="space-between">
                                <Heading size="md">Tổng thanh toán</Heading>
                                <Heading size="md" color="$blue600">${totalAfterDiscount.toLocaleString()}</Heading>
                            </HStack>
                        </VStack>
                    </Box>
                )}

                <Box mt="$6" px="$4">
                    <Heading size="md" mb="$3">Có thể bạn sẽ thích</Heading>
                    <FlatList
                        data={relatedProducts.slice(0, 6)}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => String(item.id)}
                        contentContainerStyle={{ gap: 12 }}
                        renderItem={({ item }) => (
                            <Box w={160}>
                                <ProductCard 
                                    item={item} 
                                    onPress={() => router.push({ pathname: "/product/[id]", params: { id: String(item.id) } })}
                                />
                            </Box>
                        )}
                    />
                </Box>
            </ScrollView>

            {cartItem && cartItem.length > 0 && (
                <Box p="$4" bg="$white" borderTopWidth={1} borderColor="$coolGray200" safeAreaBottom>
                    <Button 
                        size="xl" bg="$black" borderRadius="$full" 
                        onPress={() => router.push('/(main)/checkout')}
                    >
                        <ButtonText fontWeight="bold">Thanh Toán (${totalAfterDiscount.toLocaleString()})</ButtonText>
                    </Button>
                </Box>
            )}

            <Modal isOpen={showVoucherModal} onClose={() => setShowVoucherModal(false)}>
                <ModalBackdrop />
                <ModalContent>
                    <ModalHeader>
                        <Heading size="lg">Chọn Voucher</Heading>
                        <ModalCloseButton>
                            <Icon as={X} />
                        </ModalCloseButton>
                    </ModalHeader>
                    <ModalBody>
                        <VStack space="md">
                            <HStack space="sm">
                                <Input flex={1} size="md">
                                    <InputField 
                                        placeholder="Nhập mã voucher" 
                                        value={code} 
                                        onChangeText={setCode}
                                        autoCapitalize="characters"
                                    />
                                </Input>
                                <Button size="md" onPress={handleApplyVoucher}>
                                    <ButtonText>Áp dụng</ButtonText>
                                </Button>
                            </HStack>

                            <ScrollView style={{ maxHeight: 300 }}>
                                <VStack space="sm" mt="$4">
                                    {userCoupons.length > 0 ? (
                                        userCoupons.map((uc, idx) => {
                                            const c = couponList.find(item => item.id === uc.couponId);
                                            console.log('UserCoupon:', uc, 'Matched Coupon:', c);
                                            if (!c) return null;

                                            const isExpired = c.expiryDate ? new Date(c.expiryDate) < new Date() : false;
                                            const isUsed = uc.status === 'used';
                                            const isMinSpend = c.minSpend ? cartTotal >= c.minSpend : true;
                                            const isValid = !isExpired && !isUsed && isMinSpend;

                                            console.log('Rendering coupon:', c.code, { isExpired, isUsed, isMinSpend, isValid });

                                            return (
                                                <Pressable 
                                                    key={idx}
                                                    onPress={() => isValid && handleSelectVoucher(c.code)}
                                                    bg={isValid ? "$white" : "$coolGray100"}
                                                    p="$3" borderRadius="$md" borderWidth={1}
                                                    borderColor={isValid ? "$coolGray300" : "$coolGray200"}
                                                    opacity={isValid ? 1 : 0.6}
                                                >                                                                                                                                                
                                                    <HStack justifyContent="space-between" alignItems="center">
                                                        <VStack flex={1}>
                                                            <Text fontWeight="bold">{c.name}</Text>
                                                            <Text size="xs" color="$coolGray500">{c.description}</Text>
                                                            {!isMinSpend && <Text size="xs" color="$orange600">Chưa đủ điều kiện tối thiểu</Text>}
                                                            {isUsed && <Text size="xs" color="$coolGray400">Đã sử dụng</Text>}
                                                        </VStack>
                                                        {isValid && <Icon as={Check} color="$green600" />}
                                                    </HStack>
                                                </Pressable>
                                            )
                                        })
                                    ) : (
                                        <Text textAlign="center" color="$coolGray500">Bạn chưa có mã giảm giá nào</Text>
                                    )}
                                </VStack>
                            </ScrollView>
                        </VStack>
                    </ModalBody>
                </ModalContent>
            </Modal>

        </SafeAreaView>
    );
}
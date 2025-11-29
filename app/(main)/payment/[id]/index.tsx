import React, { useEffect, useState } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Pressable, Icon, Button, ButtonText, 
  Image, Center, ScrollView, useToast
} from "@gluestack-ui/themed";
import { StatusBar, Linking, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Banknote } from "lucide-react-native"; 

import { getPaymentById, initiatePayment } from "@/apis/payment";
import { IPayment } from "@/interfaces/payment";
import SplashScreen from "@/components/loading";
import PaymentDynamicContent from "@/components/payment/PaymentDymamic"; 

const paymentOptions = [
    {
        id: 'vnpay',
        title: 'VNPay',
        description: 'Thanh toán qua cổng VNPay',
        icon: require('@/assets/images/logo-vnpay.png') 
    },
    {
        id: 'momo',
        title: 'Momo',
        description: 'Thanh toán qua ví Momo',
        icon: require('@/assets/images/momo.png')
    },
    {
        id: 'zalopay',
        title: 'ZaloPay',
        description: 'Thanh toán qua ví ZaloPay',
        icon: require('@/assets/images/zalopay.png')
    },
    {
        id: 'cod',
        title: 'Thanh toán khi nhận hàng (COD)',
        description: 'Thanh toán bằng tiền mặt khi nhận hàng.',
        icon: "cod_icon" 
    },
];

type PaymentMethodId = 'vnpay' | 'momo' | 'zalopay' | 'cod';

export default function PaymentScreen() {
    const { id } = useLocalSearchParams();
    console.log('PaymentScreen loaded with id:', id);
    const router = useRouter();
    const toast = useToast();

    const [payment, setPayment] = useState<IPayment | null>(null);
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>('cod');
    const [selectedMethodChild, setSelectedMethodChild] = useState<string>('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPayment = async (paymentId: string) => {
        setLoading(true);
        try {
            const response = await getPaymentById(paymentId);
            if (response) {
                const paymentData = response.data || response;
                setPayment(paymentData);
            }
        } catch (error) {
            console.error('Error fetching payment:', error);
            setError("Không tìm thấy thông tin thanh toán");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchPayment(String(id));
    }, [id]);

    useEffect(() => {
        if (payment?.method) {
            const parts = payment.method.split('-');
            const method = parts[0] as PaymentMethodId;
            
            if (['vnpay', 'momo', 'zalopay', 'cod'].includes(method)) {
                setSelectedMethod(method);
            }
            
            const methodChild = parts.slice(1).join('-');
            setSelectedMethodChild(methodChild || '');
        }
    }, [payment]);

    const handlePayment = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await initiatePayment({
                paymentId: String(id),
                method: selectedMethod,
                methodChild: selectedMethodChild === '' ? undefined : selectedMethodChild,
            });

            if (selectedMethod === 'cod') {
                toast.show({
                    placement: "top",
                    render: ({ id }) => (
                        <Box bg="$green600" px="$4" py="$2" rounded="$md">
                            <Text color="$white" fontWeight="bold">Đặt hàng thành công!</Text>
                        </Box>
                    )
                });
                router.replace({
                    pathname: '/order-result/[id]',
                    params: { id: String(id), resultCode: '0' },
                });
            } else {
                console.log('Payment initiation response:', response);
                if (response.success && response.paymentUrl) {
                    const supported = await Linking.canOpenURL(response.paymentUrl);
                    if (supported) {
                        await Linking.openURL(response.paymentUrl);
                    } else {
                        setError('Không thể mở ứng dụng thanh toán trên thiết bị này.');
                    }
                } else {
                    setError('Khởi tạo thanh toán thất bại. Vui lòng thử lại.');
                }
            }
        } catch (error) {
            console.error('Payment failed:', error);
            setError('Có lỗi xảy ra khi xử lý thanh toán.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <SplashScreen />;
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
            <StatusBar barStyle="dark-content" />
            
            <ScrollView >
                <VStack space="xl" px="$4" py="$6">
                    
                    {/* Header: Tổng tiền */}
                    <Center>
                        <Text fontSize="$sm" fontWeight="bold" letterSpacing={1} color="$coolGray500" mb="$2">
                            PHƯƠNG THỨC THANH TOÁN
                        </Text>
                        <Text fontSize="$xs" fontWeight="bold" color="$coolGray400">
                            TỔNG THANH TOÁN
                        </Text>
                        <Heading size="3xl" color="$blue600" mt="$1">
                            ${payment ? payment.amount.toFixed(2) : '0.00'}
                        </Heading>
                    </Center>

                    {/* Content Grid */}
                    <Box 
                        borderWidth={1} borderColor="$coolGray200" 
                        borderRadius="$xl" p="$4" mt="$4" bg="$white"
                        sx={{ shadowColor: "$black", shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 }}
                    >
                        <VStack space="2xl">
                            <VStack space="md">
                                <Heading size="md">Chọn phương thức</Heading>
                                {paymentOptions.map((option) => (
                                    <Pressable
                                        key={option.id}
                                        onPress={() => {
                                            setSelectedMethod(option.id as PaymentMethodId);
                                            setSelectedMethodChild(''); 
                                        }}
                                        flexDirection="row"
                                        alignItems="center"
                                        p="$3"
                                        borderRadius="$lg"
                                        borderWidth={1}
                                        borderColor={selectedMethod === option.id ? "$blue500" : "$coolGray200"}
                                        bg={selectedMethod === option.id ? "$blue50" : "$white"}
                                    >
                                        <Box mr="$4" w={50} alignItems="center">
                                            {option.id === 'cod' ? (
                                                <Icon as={Banknote} size="xl" color="$green600"/>
                                            ) : (
                                                <Image 
                                                    source={option.icon } 
                                                    alt={option.title}
                                                    w={40} h={40} 
                                                    resizeMode="contain"
                                                />
                                            )}
                                        </Box>
                                        <VStack flex={1}>
                                            <Text fontWeight="bold" color="$coolGray900">{option.title}</Text>
                                            <Text size="xs" color="$coolGray500">{option.description}</Text>
                                        </VStack>
                                    </Pressable>
                                ))}
                            </VStack>

                            {/* Nội dung động (Dynamic Content) */}
                            <Box>
                                <PaymentDynamicContent
                                    selectedMethod={selectedMethod}
                                    selectedMethodChild={selectedMethodChild}
                                    setSelectedMethodChild={setSelectedMethodChild}
                                />
                            </Box>
                        </VStack>
                    </Box>

                    {/* Hiển thị lỗi nếu có */}
                    {error && (
                        <Box bg="$red50" p="$3" borderRadius="$md">
                            <Text color="$red600" textAlign="center" fontWeight="bold">{error}</Text>
                        </Box>
                    )}

                    {/* Footer Buttons */}
                    <VStack space="md" mt="$4">
                        <Button 
                            size="xl" bg="$black" borderRadius="$full"
                            isDisabled={loading}
                            onPress={handlePayment}
                        >
                            <ButtonText fontWeight="bold">
                                {selectedMethod === 'cod' ? 'XÁC NHẬN ĐẶT HÀNG' : 'THANH TOÁN NGAY'}
                            </ButtonText>
                        </Button>
                        
                        <Button 
                            size="xl" variant="outline" borderColor="$coolGray300" borderRadius="$full"
                            onPress={() => router.back()}
                        >
                            <ButtonText color="$coolGray600">QUAY LẠI</ButtonText>
                        </Button>
                    </VStack>

                </VStack>
            </ScrollView>
        </SafeAreaView>
    );
}
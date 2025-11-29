import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, useNavigation } from "@react-navigation/native";
import {
    Box,
    VStack,
    HStack,
    Text,
    Heading,
    Button,
    ButtonText,
    Center,
    Spinner,
    Icon,
    AlertCircleIcon,
    CheckCircleIcon,
    ClockIcon,
} from "@gluestack-ui/themed";
import { IOrder } from "@/interfaces/order";
import { IPayment, IPaymentUpdate } from "@/interfaces/payment";
import { getPaymentById, updatePayment } from "@/apis/payment";
import { getOrderById } from "@/apis/order";
import SplashScreen from "@/components/loading";
type PaymentResultRouteParams = {
    id: string;
    resultCode?: string;
    return_code?: string;
    vnp_ResponseCode?: string;
};

export default function PaymentResultScreen() {
    const route = useRoute();
    const navigation = useNavigation<any>();
    const { id, resultCode, return_code, vnp_ResponseCode } = route.params as PaymentResultRouteParams;

    console.log('Payment Result Params:', route.params);
    const [payment, setPayment] = React.useState<IPayment | null>(null);
    const [order, setOrder] = React.useState<IOrder | null>(null);
    const [status, setStatus] = React.useState<'success' | 'failed' | 'pending'>('success');
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        if (resultCode === '0' || return_code === '00' || vnp_ResponseCode === '00') {
            setStatus('success');
        } else if (resultCode === '-1') {
            setStatus('pending');
        } else {
            setStatus('failed');
        }
    }, [resultCode, return_code, vnp_ResponseCode]);

    const fetchPayment = async (paymentId: string) => {
        setLoading(true);
        try {
            const response = await getPaymentById(paymentId);
            if (response) {
                setPayment(response);
            }
        } catch (error) {
            
        } finally {
            setLoading(false);
        }
    }

    const fetchePaymentUpdate = async (paymentId: string, dto: IPaymentUpdate) => {
        setLoading(true);
        try {
            const response = await updatePayment(paymentId, dto);
            if (response) {
                setPayment(response);
            }   
        } catch (error) {
            
        } finally {
            setLoading(false);
        }
    };

    const fetchOrder = async (orderId: string) => {
        setLoading(true);
        try {
            const response = await getOrderById(orderId);
            if (response) {
                setOrder(response);
            }
        } catch (error) {
           
        } finally {
            setLoading(false);
        }
    }

    React.useEffect(() => {
        if (id) fetchPayment(id);
    }, [id]);

    React.useEffect(() => {
        if (payment?.orderId) {
            fetchOrder(payment.orderId);
        }
    }, [payment]);

    React.useEffect(() => {
        if (payment && status === 'success' && payment.status !== 'completed') {
            fetchePaymentUpdate(id, { status: 'success' });
        } else if (payment && status === 'failed' && payment.status !== 'failed') {
            fetchePaymentUpdate(id, { status: 'failed' });
        } else if (payment && status === 'pending' && payment.status !== 'pending') {
            fetchePaymentUpdate(id, { status: 'pending' });
        }
    }, [payment, status]);

    if (loading) {
        return <SplashScreen />
    }

    if (status === 'failed') {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} >
                    <Box flex={1} bg="$white" safeArea p="$5">
                        <Center>
                            <Heading size="2xl" mb="$12" textAlign="center" textTransform="uppercase" letterSpacing={2}>
                                PAYMENT FAILED
                            </Heading>
                            <VStack space="xl" alignItems="center" w="$full">
                                <Box p="$5">
                                    <Icon as={AlertCircleIcon} size="xl" color="$red500" w={100} h={100} />
                                </Box>
                                
                                <Heading size="md" textAlign="center">
                                    Your Payment Could Not Be Processed
                                </Heading>

                                <Text textAlign="center" color="$coolGray500">
                                    Unfortunately, we were unable to process your payment for order <Text fontWeight="$bold" color="$textDark900">#{order?.id}</Text>. Please try again with another payment method or contact your bank for assistance.
                                </Text>

                                <VStack w="$full" space="md" mt="$5">
                                    <Button 
                                        variant="outline" 
                                        action="secondary" 
                                        size="xl" 
                                        onPress={() => navigation.navigate('Home')}
                                        borderColor="$coolGray400"
                                    >
                                        <ButtonText color="$textDark900" fontWeight="$semibold">BACK TO HOME</ButtonText>
                                    </Button>
                                    <Button 
                                        bg="$black" 
                                        size="xl" 
                                        onPress={() => navigation.navigate('Checkout')}
                                    >
                                        <ButtonText color="$white" fontWeight="$semibold">TRY AGAIN</ButtonText>
                                    </Button>
                                </VStack>
                            </VStack>
                        </Center>
                    </Box>
                </ScrollView>
            </SafeAreaView>
            );
        }

        if (status === 'pending') {
            return (
                <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
                    <Box flex={1} bg="$white" safeArea p="$5">
                        <Center>
                            <Heading size="2xl" mb="$12" textAlign="center" textTransform="uppercase" letterSpacing={2}>
                                PAYMENT PENDING
                            </Heading>
                            <VStack space="xl" alignItems="center" w="$full">
                                <Box p="$5">
                                    <Icon as={ClockIcon} size="xl" color="$amber500" w={100} h={100} />
                                </Box>
                                
                                <Heading size="md" textAlign="center">
                                    Your Payment is Being Processed
                                </Heading>

                                <Text textAlign="center" color="$coolGray500">
                                    Your payment for order <Text fontWeight="$bold" color="$textDark900">#{id}</Text> is currently pending. We will notify you once the payment has been successfully processed.
                                </Text>

                                <VStack w="$full" space="md" mt="$5">
                                    <Button 
                                        variant="outline" 
                                        action="secondary" 
                                        size="xl" 
                                        onPress={() => navigation.navigate('Home')}
                                        borderColor="$coolGray400"
                                    >
                                        <ButtonText color="$textDark900" fontWeight="$semibold">BACK TO HOME</ButtonText>
                                    </Button>
                                    <Button 
                                        bg="$black" 
                                        size="xl" 
                                        onPress={() => navigation.navigate('OrderDetail', { id: order?.id })}
                                    >
                                        <ButtonText color="$white" fontWeight="$semibold">CHECK ORDER STATUS</ButtonText>
                                    </Button>
                                </VStack>
                            </VStack>
                        </Center>
                    </Box>
                </ScrollView>
            </SafeAreaView>
            );
        }

        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
                <Box flex={1} bg="$white" safeArea p="$5">
                    <Center>
                        <Heading size="2xl" mb="$12" textAlign="center" textTransform="uppercase" letterSpacing={2}>
                            PAYMENT COMPLETE
                        </Heading>
                        <VStack space="xl" alignItems="center" w="$full">
                            <Box p="$5">
                                <Icon as={CheckCircleIcon} size="xl" color="$green600" w={100} h={100} />
                            </Box>
                            
                            <Heading size="md" textAlign="center">
                                Your Order Is Completed
                            </Heading>

                            <Text textAlign="center" color="$coolGray500">
                                Thank You For Your Order <Text fontWeight="$bold" color="$textDark900">#{order?.id}</Text>! Your Order Is Being Processed And Will Be Completed Within 3-6 Hours. You Will Receive An Email Confirmation When Your Order Is Completed.
                            </Text>

                            <VStack w="$full" space="md" mt="$5">
                                <Button 
                                    variant="outline" 
                                    action="secondary" 
                                    size="xl" 
                                    onPress={() => navigation.navigate('shop/index')}
                                    borderColor="$coolGray400"
                                >
                                    <ButtonText 
                                        color="$textDark900" 
                                        fontWeight="$semibold"
                                    >CONTINUE SHOPPING</ButtonText>
                                </Button>
                                <Button 
                                    bg="$black" 
                                    size="xl" 
                                    onPress={() => navigation.navigate('OrderDetail', { id: order?.id })}
                                >
                                    <ButtonText color="$white" fontWeight="$semibold">VIEW YOUR ORDER</ButtonText>
                                </Button>
                            </VStack>
                        </VStack>
                    </Center>
                </Box>
            </ScrollView>
        </SafeAreaView>
    );
}
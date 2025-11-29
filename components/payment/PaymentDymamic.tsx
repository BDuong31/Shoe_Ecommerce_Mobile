import React from "react";
import { 
  Box, VStack, HStack, Text, Heading, Image, Pressable, Icon 
} from "@gluestack-ui/themed";
import { Package, Check } from "lucide-react-native"; // Dùng Package icon cho COD

type PaymentMethodId = 'vnpay' | 'momo' | 'zalopay' | 'cod';

type PaymentViewProps = {
    selectedMethod: PaymentMethodId;
    selectedMethodChild: string;
    setSelectedMethodChild: (method: string) => void;
}

const PaymentDynamicContent = ({ selectedMethod, selectedMethodChild, setSelectedMethodChild }: PaymentViewProps) => {
    
    // Component chung cho từng lựa chọn con (Option Item)
    const OptionItem = ({ id, title, subtitle, iconSrc, isSelected, onPress }: any) => (
        <Pressable
            onPress={onPress}
            bg={isSelected ? "$white" : "transparent"}
            borderWidth={1}
            borderColor={isSelected ? "$blue500" : "$coolGray300"}
            borderRadius="$lg"
            p="$4"
            mb="$3"
            sx={{
                shadowColor: isSelected ? "$blue500" : "transparent",
                shadowOpacity: isSelected ? 0.1 : 0,
                shadowRadius: 4,
                elevation: isSelected ? 2 : 0
            }}
        >
            <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1} mr="$4">
                    <Text fontWeight="bold" color="$coolGray800" size="sm">{title}</Text>
                    {subtitle && <Text size="xs" color="$coolGray500" mt="$1">{subtitle}</Text>}
                </VStack>
                
                {/* Icon Logo */}
                {iconSrc && (
                    <Box w={50} h={50} bg="$white" borderRadius="$md" overflow="hidden" justifyContent="center" alignItems="center">
                        <Image 
                            source={typeof iconSrc === 'string' ? { uri: iconSrc } : iconSrc} 
                            alt={id} 
                            w="100%" h="100%" 
                            resizeMode="contain" 
                        />
                    </Box>
                )}
            </HStack>
            
            {/* Dấu tick khi chọn */}
            {isSelected && (
                <Box position="absolute" top={-8} right={-8} bg="$blue500" borderRadius="$full" p="$1">
                    <Icon as={Check} size="xs" color="$white" />
                </Box>
            )}
        </Pressable>
    );

    switch (selectedMethod) {
        case 'vnpay':
            return (
                <VStack space="md">
                    <Heading size="md" mb="$2">VNPay Payment</Heading>
                    
                    <OptionItem
                        id="VNPAYQR"
                        title="App Ngân hàng và Ví điện tử (VNPay QR)"
                        isSelected={selectedMethodChild === 'VNPAYQR'}
                        onPress={() => setSelectedMethodChild('VNPAYQR')}
                        iconSrc={require('@/assets/images/VNPAYQR.png')}
                    />
                    <OptionItem
                        id="VNBANK"
                        title="Thẻ nội địa và tài khoản ngân hàng"
                        isSelected={selectedMethodChild === 'VNBANK'}
                        onPress={() => setSelectedMethodChild('VNBANK')}
                        iconSrc={require('@/assets/images/VNPAYBANK.png')}
                    />
                    <OptionItem
                        id="INTCARD"
                        title="Thẻ thanh toán quốc tế"
                        isSelected={selectedMethodChild === 'INTCARD'}
                        onPress={() => setSelectedMethodChild('INTCARD')}
                        iconSrc={require('@/assets/images/VNPAYVISA.png')}
                    />
                    <OptionItem
                        id="VNMART"
                        title="App VNPAY QR"
                        isSelected={selectedMethodChild === 'VNMART'}
                        onPress={() => setSelectedMethodChild('VNMART')}
                        iconSrc={require('@/assets/images/VNPAYMART.png')}
                    />
                </VStack>
            );

        case 'momo':
            return (
                <VStack space="md">
                    <Heading size="md" mb="$2">Momo Payment</Heading>
                    
                    <OptionItem
                        id="captureWallet"
                        title="Ví MoMo"
                        isSelected={selectedMethodChild === 'captureWallet'}
                        onPress={() => setSelectedMethodChild('captureWallet')}
                        iconSrc={require('@/assets/images/momo.png')}
                    />
                    <OptionItem
                        id="payWithVTS"
                        title="Ví trả sau"
                        isSelected={selectedMethodChild === 'payWithVTS'}
                        onPress={() => setSelectedMethodChild('payWithVTS')}
                        iconSrc={require('@/assets/images/vtsmomo.png')}
                    />
                    <OptionItem
                        id="payWithATM"
                        title="Thẻ ATM nội địa"
                        isSelected={selectedMethodChild === 'payWithATM'}
                        onPress={() => setSelectedMethodChild('payWithATM')}
                        iconSrc={require('@/assets/images/momoatm.png')}
                    />
                    <OptionItem
                        id="payWithCC"
                        title="Thẻ Visa/Mastercard/JCB"
                        isSelected={selectedMethodChild === 'payWithCC'}
                        onPress={() => setSelectedMethodChild('payWithCC')}
                        iconSrc={require('@/assets/images/momocc.png')}
                    />

                </VStack>
            );

        case 'zalopay':
            return (
                <VStack space="md">
                    <Heading size="md" mb="$2">ZaloPay Payment</Heading>
                    
                    <OptionItem
                        id="qr"
                        title="Mở ứng dụng ZaloPay"
                        isSelected={selectedMethodChild === 'qr'}
                        onPress={() => setSelectedMethodChild('qr')}
                        iconSrc={require('@/assets/images/zalopayqr.png')}
                    />
                    <OptionItem
                        id="cc"
                        title="Thẻ quốc tế"
                        isSelected={selectedMethodChild === 'cc'}
                        onPress={() => setSelectedMethodChild('cc')}
                        iconSrc={require('@/assets/images/zalopaycc.png')}
                    />
                    <OptionItem
                        id="vietqr"
                        title="Thẻ nội địa"
                        isSelected={selectedMethodChild === 'vietqr'}
                        onPress={() => setSelectedMethodChild('vietqr')}
                        iconSrc={require('@/assets/images/zalopayvietqr.png')}
                    />
                    <OptionItem
                        id="atm-one-form"
                        title="Thẻ / Tài khoản nội địa"
                        isSelected={selectedMethodChild === 'atm-one-form'}
                        onPress={() => setSelectedMethodChild('atm-one-form')}
                        iconSrc={require('@/assets/images/zalopayatm.png')}
                    />
                </VStack>
            );

        case 'cod':
            return (
                <VStack space="md">
                    <HStack alignItems="center" space="sm" mb="$2">
                        <Icon as={Package} size="xl" color="$blue600" />
                        <Heading size="md" color="$coolGray800">Thanh toán khi nhận hàng (COD)</Heading>
                    </HStack>
                    
                    <Box bg="$coolGray50" p="$4" borderRadius="$xl" borderWidth={1} borderColor="$coolGray200">
                        <Text color="$coolGray800" fontWeight="medium" lineHeight="$md">
                            Bạn sẽ thanh toán bằng tiền mặt cho <Text fontWeight="bold" color="$blue600">nhân viên giao hàng</Text> khi nhận được sản phẩm.
                        </Text>
                        <Text color="$coolGray500" size="sm" mt="$2">
                            Vui lòng chuẩn bị đúng số tiền thanh toán để quá trình giao hàng diễn ra thuận lợi.
                        </Text>
                    </Box>
                </VStack>
            );

        default:
            return null;
    }
};

export default PaymentDynamicContent;
import React, { useEffect, useState } from 'react';
import { 
  Box, VStack, HStack, Text, Heading, Pressable, Checkbox, CheckboxIndicator, 
  CheckboxIcon, CheckboxLabel, Icon, Button, ButtonText,
  Modal, ModalBackdrop, ModalContent, ModalHeader, ModalCloseButton, ModalBody, useToast
} from "@gluestack-ui/themed";
import { Check, Edit2, Plus, X } from "lucide-react-native";
import { Alert, ScrollView } from 'react-native';

import { IAddress } from '@/interfaces/address';
import { getAddresses } from '@/apis/address';
import { useUserProfile } from '@/context/user-context';

export type CheckoutFormData = {
  addressId?: string | null;
  deliveryOption: 'standard' | 'collect';
}

type CheckoutFormProps = {
  onSubmit: (data: CheckoutFormData) => void;
  onChangeDeliveryOption?: (option: 'standard' | 'collect') => void;
  initialDeliveryOption?: 'standard' | 'collect';
  isLoading?: boolean;
};

const CheckoutForm = ({ onSubmit, onChangeDeliveryOption, initialDeliveryOption = 'standard', isLoading }: CheckoutFormProps) => {
  const { userProfile } = useUserProfile();
  // const toast = useToast(); // Nếu dùng toast context

  const [isCheckBilling, setIsCheckBilling] = useState(false);
  const [isCheckAge, setIsCheckAge] = useState(false);
  const [isCheckEmail, setIsCheckEmail] = useState(false);

  const [addresses, setAddresses] = useState<IAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<IAddress | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'collect'>(initialDeliveryOption);

  const fetchAddresses = async () => {
    try {
      const response = await getAddresses();
      setAddresses(response || []);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [userProfile]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const defaultAddr = addresses.find(a => a.isDefault);
      setSelectedAddress(defaultAddr || addresses[0]);
    }
  }, [addresses]);

  const handleDeliveryChange = (option: 'standard' | 'collect') => {
    setDeliveryOption(option);
    if (onChangeDeliveryOption) onChangeDeliveryOption(option);
  };

  const handleSubmitClick = () => {
    if (!isCheckBilling || !isCheckAge || !isCheckEmail) {
      Alert.alert("Lỗi", "Vui lòng đồng ý với các điều khoản trước khi tiếp tục.");
      return;
    }
    
    if (deliveryOption === 'standard' && !selectedAddress) {
        Alert.alert("Lỗi", "Vui lòng chọn địa chỉ giao hàng.");
        return;
    }

    onSubmit({
      addressId: deliveryOption === 'standard' ? selectedAddress?.id : null,
      deliveryOption: deliveryOption
    });
  };

  return (
    <VStack space="xl">
      {/* 1. Delivery Address Section */}
      {deliveryOption === 'standard' && (
        <VStack space="sm">
          <Heading size="md">Địa chỉ giao hàng</Heading>
          <Text size="sm" color="$coolGray500">Chúng tôi sẽ gửi hàng đến địa chỉ này.</Text>
          
          {selectedAddress ? (
            <Box bg="$coolGray50" p="$4" borderRadius="$lg" borderWidth={1} borderColor="$coolGray200">
              <HStack justifyContent="space-between" alignItems="flex-start">
                <VStack flex={1} space="xs">
                  <Text fontWeight="bold" color="$coolGray800">{selectedAddress.fullName}</Text>
                  <Text size="sm" color="$coolGray600">{selectedAddress.streetAdress}, {selectedAddress.cityProvince}</Text>
                  <Text size="sm" color="$coolGray600">{selectedAddress.phone}</Text>
                </VStack>
                <Pressable onPress={() => setShowAddressModal(true)}>
                  <Text color="$blue600" fontWeight="bold">Thay đổi</Text>
                </Pressable>
              </HStack>
            </Box>
          ) : (
            <Pressable onPress={() => setShowAddressModal(true)} bg="$coolGray100" p="$4" borderRadius="$lg" alignItems="center">
                <Text color="$blue600" fontWeight="bold">+ Thêm địa chỉ mới</Text>
            </Pressable>
          )}
        </VStack>
      )}

      {/* 2. Delivery Options */}
      <VStack space="sm">
        <Heading size="md">Phương thức vận chuyển</Heading>
        
        <Pressable 
            onPress={() => handleDeliveryChange('standard')}
            bg={deliveryOption === 'standard' ? "$white" : "transparent"}
            borderWidth={deliveryOption === 'standard' ? 2 : 1}
            borderColor={deliveryOption === 'standard' ? "$black" : "$coolGray300"}
            p="$4" borderRadius="$lg"
        >
            <HStack justifyContent="space-between" alignItems="center">
                <VStack>
                    <Text fontWeight="bold" color={deliveryOption === 'standard' ? "$black" : "$coolGray500"}>Giao hàng tiêu chuẩn</Text>
                    <Text size="xs" color="$coolGray500">Nhận hàng tại địa chỉ của bạn</Text>
                </VStack>
                <Text fontWeight="bold" color="$blue600">$6.00</Text>
            </HStack>
        </Pressable>

        <Pressable 
            onPress={() => handleDeliveryChange('collect')}
            bg={deliveryOption === 'collect' ? "$white" : "transparent"}
            borderWidth={deliveryOption === 'collect' ? 2 : 1}
            borderColor={deliveryOption === 'collect' ? "$black" : "$coolGray300"}
            p="$4" borderRadius="$lg"
        >
            <HStack justifyContent="space-between" alignItems="center">
                <VStack>
                    <Text fontWeight="bold" color={deliveryOption === 'collect' ? "$black" : "$coolGray500"}>Nhận tại cửa hàng</Text>
                    <Text size="xs" color="$coolGray500">Đến cửa hàng gần nhất để lấy</Text>
                </VStack>
                <Text fontWeight="bold" color="$blue600">Miễn phí</Text>
            </HStack>
        </Pressable>
      </VStack>

      {/* 3. Checkboxes */}
      <VStack space="md" mt="$2">
        <Checkbox 
            size="md" isInvalid={false} isDisabled={false} value="billing" 
            isChecked={isCheckBilling} onChange={setIsCheckBilling}
        >
            <CheckboxIndicator mr="$2"><CheckboxIcon as={Check} /></CheckboxIndicator>
            <CheckboxLabel>Địa chỉ thanh toán giống địa chỉ giao hàng</CheckboxLabel>
        </Checkbox>

        <Checkbox 
            size="md" value="age" 
            isChecked={isCheckAge} onChange={setIsCheckAge}
        >
            <CheckboxIndicator mr="$2"><CheckboxIcon as={Check} /></CheckboxIndicator>
            <CheckboxLabel>Tôi xác nhận mình trên 13 tuổi</CheckboxLabel>
        </Checkbox>

        <Checkbox 
            size="md" value="email" 
            isChecked={isCheckEmail} onChange={setIsCheckEmail}
        >
            <CheckboxIndicator mr="$2"><CheckboxIcon as={Check} /></CheckboxIndicator>
            <CheckboxLabel>Đăng ký nhận tin khuyến mãi qua email</CheckboxLabel>
        </Checkbox>
      </VStack>

      {/* 4. Submit Button */}
      <Button 
        onPress={handleSubmitClick} 
        bg="$black" size="xl" borderRadius="$lg" 
        isDisabled={isLoading}
      >
        <ButtonText fontWeight="bold">
            {isLoading ? "Đang xử lý..." : "TIẾP TỤC THANH TOÁN"}
        </ButtonText>
      </Button>

      {/* ADDRESS MODAL (Đơn giản hóa để demo) */}
      <Modal isOpen={showAddressModal} onClose={() => setShowAddressModal(false)}>
        <ModalBackdrop />
        <ModalContent>
            <ModalHeader>
                <Heading size="lg">Chọn địa chỉ</Heading>
                <ModalCloseButton><Icon as={X}/></ModalCloseButton>
            </ModalHeader>
            <ModalBody>
                <ScrollView style={{ maxHeight: 300 }}>
                    <VStack space="sm">
                        {addresses.map(addr => (
                            <Pressable 
                                key={addr.id} 
                                onPress={() => { setSelectedAddress(addr); setShowAddressModal(false); }}
                                p="$3" borderWidth={1} borderRadius="$md"
                                borderColor={selectedAddress?.id === addr.id ? "$blue500" : "$coolGray200"}
                                bg={selectedAddress?.id === addr.id ? "$blue50" : "$white"}
                            >
                                <Text fontWeight="bold">{addr.fullName}</Text>
                                <Text size="sm">{addr.streetAdress}, {addr.cityProvince}</Text>
                            </Pressable>
                        ))}
                        {/* Nút thêm địa chỉ (Cần implement form thêm) */}
                        <Button variant="outline" onPress={() => alert('Tính năng thêm địa chỉ đang phát triển')}>
                            <ButtonText>+ Thêm địa chỉ mới</ButtonText>
                        </Button>
                    </VStack>
                </ScrollView>
            </ModalBody>
        </ModalContent>
      </Modal>

    </VStack>
  );
};

export default CheckoutForm;
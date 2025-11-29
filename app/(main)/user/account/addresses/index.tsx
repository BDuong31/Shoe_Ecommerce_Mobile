import React, { useState, useEffect } from 'react';
import { Alert, Platform, KeyboardAvoidingView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Box,
  Text,
  VStack,
  HStack,
  Heading,
  Input,
  InputField,
  Button,
  ButtonText,
  ButtonSpinner,
  ScrollView,
  Center,
  FormControl,
  FormControlLabel,
  FormControlLabelText,
  Icon,
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  CloseIcon,
  Badge,
  BadgeText,
  Pressable,
  Divider
} from '@gluestack-ui/themed';
import { 
  ChevronLeft, 
  Plus, 
  MapPin, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  CheckCircle2 
} from 'lucide-react-native';
import { router } from "expo-router";

// Import API (Giữ nguyên logic gọi API của bạn)
import { createAddress, deleteAddress, getAddresses, updateAddress } from '@/apis/address';
// Import Interfaces (Giả định đường dẫn)
import { IAddress, IAddressCreate, IAddressUpdate } from '@/interfaces/address';
// Import SplashScreen (Giả định đường dẫn)
import SplashScreen from '@/components/loading';

export default function AddressView() {
  // State quản lý dữ liệu
  const [addressList, setAddressList] = useState<IAddress[] | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State quản lý Modal Delete
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<IAddress | null>(null);

  // State quản lý Modal Add/Edit
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [modalType, setModalType] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State cho Add/Edit
  const [formFullName, setFormFullName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formStreet, setFormStreet] = useState('');
  const [formCity, setFormCity] = useState('');

  // Fetch Addresses
  const fetchAddresses = async () => {
    // Nếu đang loading lần đầu thì set loading true
    // Nếu refresh lại danh sách thì có thể không cần set loading toàn màn hình
    if (!addressList) setLoading(true);
    try {
      const response = await getAddresses();
      console.log('Fetched addresses:', response);
      if (response) {
        setAddressList(response);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      Alert.alert("Error", "Failed to fetch addresses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // Handle Set Default
  const handleIsDefault = async (id: string) => {
    setLoading(true);
    try {
      const updatedAddress: IAddressUpdate = {
        isDefault: true,
      };
      const response = await updateAddress(id, updatedAddress);
      if (response) {
        await fetchAddresses();
      }
    } catch (err) {
      console.error('Error update addresses: ', err);
      Alert.alert("Error", "Failed to set default address");
    } finally {
      setLoading(false);
    }
  };

  // Handle Delete
  const confirmDelete = (address: IAddress) => {
    setAddressToDelete(address);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!addressToDelete) return;
    setIsSubmitting(true);
    try {
      const response = await deleteAddress(addressToDelete.id);
      if (response) {
        await fetchAddresses();
        setShowDeleteModal(false);
        setAddressToDelete(null);
      }
    } catch (err) {
      console.error('Error deleting address: ', err);
      Alert.alert("Error", "Failed to delete address");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Open Add/Edit Modal
  const openModal = (type: 'add' | 'edit', address?: IAddress) => {
    setModalType(type);
    if (type === 'edit' && address) {
      setEditingId(address.id);
      setFormFullName(address.fullName);
      setFormPhone(address.phone);
      setFormStreet(address.streetAdress);
      setFormCity(address.cityProvince);
    } else {
      setEditingId(null);
      setFormFullName('');
      setFormPhone('');
      setFormStreet('');
      setFormCity('');
    }
    setShowAddEditModal(true);
  };

  // Handle Submit Add/Edit
  const handleAddressSubmit = async () => {
    // Validate cơ bản
    if (!formFullName || !formPhone || !formStreet || !formCity) {
      Alert.alert("Missing Info", "Please fill in all fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (modalType === 'add') {
        const newAddress: IAddressCreate = {
            fullName: formFullName,
            phone: formPhone,
            streetAdress: formStreet,
            cityProvince: formCity,
            isDefault: false // Mặc định là false khi tạo mới
        };
        const response = await createAddress(newAddress);
        if (response) {
          await fetchAddresses();
          setShowAddEditModal(false);
        }
      } else if (modalType === 'edit' && editingId) {
        const updateData: IAddressUpdate = {
            fullName: formFullName,
            phone: formPhone,
            streetAdress: formStreet,
            cityProvince: formCity,
        };
        const response = await updateAddress(editingId, updateData);
        if (response) {
          await fetchAddresses();
          setShowAddEditModal(false);
        }
      }
    } catch (err) {
      console.error('Error submitting address: ', err);
      Alert.alert("Error", "Failed to save address");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && !addressList) {
    return <SplashScreen />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <Box flex={1} bg="$coolGray100">
        
        {/* Header */}
        <HStack px="$4" py="$3" alignItems="center" bg="$white" borderBottomWidth={1} borderColor="$coolGray200">
          <TouchableOpacity onPress={() => router.back()}>
            <Icon as={ChevronLeft} size="xl" color="$coolGray900" />
          </TouchableOpacity>
          <Heading ml="$4" fontSize="$lg" color="$coolGray900" flex={1}>
            My Addresses
          </Heading>
          <TouchableOpacity onPress={() => openModal('add')}>
             <Icon as={Plus} size="xl" color="$coolGray900" />
          </TouchableOpacity>
        </HStack>

        <ScrollView contentContainerStyle={{ paddingBottom: 100, paddingTop: 16 }}>
          <VStack space="md" px="$4">
            {addressList?.map((addr) => (
              <Box 
                key={addr.id} 
                bg="$white" 
                p="$4" 
                borderRadius="$lg" 
                borderWidth={1} 
                borderColor={addr.isDefault ? "$blue500" : "$coolGray200"}
                shadowColor="$black"
                shadowOpacity={0.05}
                shadowRadius={3}
                elevation={1}
              >
                <HStack justifyContent="space-between" alignItems="flex-start" mb="$2">
                  <VStack flex={1}>
                    <HStack alignItems="center" space="sm" mb="$1">
                        <Text fontWeight="$bold" color="$coolGray900" fontSize="$md">{addr.fullName}</Text>
                        <Box w={1} h={15} bg="$coolGray300" />
                        <Text color="$coolGray500" fontSize="$sm">{addr.phone}</Text>
                    </HStack>
                    {addr.isDefault && (
                        <Badge size="md" variant="solid" action="info" alignSelf="flex-start" mb="$2" bg="$blue100">
                            <BadgeText color="$blue600">Default</BadgeText>
                        </Badge>
                    )}
                  </VStack>
                </HStack>

                <VStack space="xs" mb="$4">
                    <Text color="$coolGray600">{addr.streetAdress}</Text>
                    <Text color="$coolGray600">{addr.cityProvince}</Text>
                </VStack>

                <Divider bg="$coolGray100" mb="$3"/>

                <HStack justifyContent="space-between" alignItems="center">
                   {!addr.isDefault ? (
                       <Button variant="link" size="xs" onPress={() => handleIsDefault(addr.id)} p="$0">
                           <ButtonText color="$coolGray500">Set as Default</ButtonText>
                       </Button>
                   ) : <Box />}

                   <HStack space="lg">
                       {!addr.isDefault && (
                        <Pressable onPress={() => openModal('edit', addr)}>
                            <Text color="$blue600" fontWeight="$medium">Edit</Text>
                        </Pressable>
                       )}
                       
                       <Pressable onPress={() => confirmDelete(addr)}>
                            <Text color="$red600" fontWeight="$medium">Delete</Text>
                       </Pressable>
                   </HStack>
                </HStack>
              </Box>
            ))}

            {(!addressList || addressList.length === 0) && (
              <Center py="$10">
                <Icon as={MapPin} size="4xl" color="$coolGray300" mb="$4" />
                <Text color="$coolGray500">You have no saved addresses.</Text>
                <Button variant="outline" mt="$4" onPress={() => openModal('add')}>
                    <ButtonText>Add New Address</ButtonText>
                </Button>
              </Center>
            )}
          </VStack>
        </ScrollView>

        {/* --- MODAL ADD / EDIT ADDRESS --- */}
        <Modal
          isOpen={showAddEditModal}
          onClose={() => setShowAddEditModal(false)}
        >
          <ModalBackdrop />
          <ModalContent>
            <ModalHeader>
              <Heading size="lg">{modalType === 'add' ? 'Add New Address' : 'Update Address'}</Heading>
              <ModalCloseButton>
                <Icon as={CloseIcon} />
              </ModalCloseButton>
            </ModalHeader>
            <ModalBody>
               <VStack space="md">
                  <FormControl>
                    <FormControlLabel><FormControlLabelText>Full Name</FormControlLabelText></FormControlLabel>
                    <Input><InputField value={formFullName} onChangeText={setFormFullName} placeholder="e.g. John Doe"/></Input>
                  </FormControl>

                  <FormControl>
                    <FormControlLabel><FormControlLabelText>Phone Number</FormControlLabelText></FormControlLabel>
                    <Input><InputField value={formPhone} onChangeText={setFormPhone} placeholder="e.g. 0901234567" keyboardType="phone-pad"/></Input>
                  </FormControl>

                  <FormControl>
                    <FormControlLabel><FormControlLabelText>Street Address</FormControlLabelText></FormControlLabel>
                    <Input><InputField value={formStreet} onChangeText={setFormStreet} placeholder="e.g. 123 Main St"/></Input>
                  </FormControl>

                  <FormControl>
                    <FormControlLabel><FormControlLabelText>City / Province</FormControlLabelText></FormControlLabel>
                    <Input><InputField value={formCity} onChangeText={setFormCity} placeholder="e.g. Ho Chi Minh"/></Input>
                  </FormControl>
               </VStack>
            </ModalBody>
            <ModalFooter>
              <Button
                variant="outline"
                size="sm"
                action="secondary"
                mr="$3"
                onPress={() => setShowAddEditModal(false)}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                size="sm"
                action="primary"
                onPress={handleAddressSubmit}
                isDisabled={isSubmitting}
                bg="$black"
              >
                {isSubmitting && <ButtonSpinner mr="$2" color="$white"/>}
                <ButtonText>Save</ButtonText>
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

        {/* --- MODAL DELETE CONFIRMATION --- */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
        >
          <ModalBackdrop />
          <ModalContent>
            <ModalHeader>
              <Heading size="lg" color="$red600">Confirm Delete</Heading>
              <ModalCloseButton>
                <Icon as={CloseIcon} />
              </ModalCloseButton>
            </ModalHeader>
            <ModalBody>
              <Text>
                Are you sure you want to delete the address at <Text fontWeight="bold">{addressToDelete?.streetAdress}</Text>?
              </Text>
              <Text mt="$2" size="sm" color="$coolGray500">This action cannot be undone.</Text>
            </ModalBody>
            <ModalFooter>
              <Button
                variant="outline"
                size="sm"
                action="secondary"
                mr="$3"
                onPress={() => setShowDeleteModal(false)}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                size="sm"
                action="negative"
                onPress={handleConfirmDelete}
                isDisabled={isSubmitting}
                bg="$red600"
              >
                {isSubmitting && <ButtonSpinner mr="$2" color="$white"/>}
                <ButtonText>Delete</ButtonText>
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

      </Box>
    </SafeAreaView>
  );
}
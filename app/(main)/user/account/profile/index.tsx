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
  Avatar,
  AvatarImage,
  AvatarFallbackText,
  Radio,
  RadioGroup,
  RadioIndicator,
  RadioIcon,
  RadioLabel,
  CircleIcon,
  ScrollView,
  Center,
  FormControl,
  FormControlLabel,
  FormControlLabelText,
  Image,
  Pressable,
  Icon,
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  CloseIcon,
  FormControlError,
  FormControlErrorIcon,
  FormControlErrorText,
  AlertCircleIcon
} from '@gluestack-ui/themed';
import * as ImagePicker from 'expo-image-picker'; 

import { updateUserProfile } from "@/apis/user";
import { useUserProfile } from "@/context/user-context";
import SplashScreen from '@/components/loading';
import { router } from "expo-router";
import { ChevronLeft } from 'lucide-react-native';

export default function ProfileView() {
  const { userProfile, setUserProfile, loading } = useUserProfile();

  const [fullName, setFullName] = useState<string>(userProfile?.fullName ?? '');
  const [email, setEmail] = useState<string>(userProfile?.email ?? '');
  const [phone, setPhone] = useState<string>(userProfile?.phone ?? '');
  const [gender, setGender] = useState<string>(userProfile?.gender ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string>(userProfile?.avatar ?? '');
  const [avatarFile, setAvatarFile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // State quản lý hiển thị Modal
  const [isEmailModalVisible, setEmailModalVisible] = useState(false);
  const [isPhoneModalVisible, setPhoneModalVisible] = useState(false);

  // State cho các input trong Modal
  const [inputOldEmail, setInputOldEmail] = useState('');
  const [inputNewEmail, setInputNewEmail] = useState('');
  const [inputOldPhone, setInputOldPhone] = useState('');
  const [inputNewPhone, setInputNewPhone] = useState('');
  
  // State quản lý lỗi trong Modal
  const [modalError, setModalError] = useState('');

  const hideEmail = (email: string) => {
    if (!email) return '';
    const parts = email.split('@');
    if (parts.length !== 2) return email;
    const namePart = parts[0];
    const domainPart = parts[1];
    const hiddenName = namePart.length <= 2 ? namePart[0] + '*' : namePart[0] + '*'.repeat(namePart.length - 2) + namePart[namePart.length - 1];
    return `${hiddenName}@${domainPart}`;
  };

  const hidePhone = (phone: string) => {
    if (!phone) return '';
    if (phone.length < 4) return phone;
    return '*'.repeat(phone.length - 2) + phone.slice(-2);
  };

  useEffect(() => {
    if (userProfile) {
      setFullName(userProfile.fullName ?? '');
      setEmail(userProfile.email ?? '');
      setPhone(userProfile.phone ?? '');
      setGender(userProfile.gender ?? '');
      setAvatarUrl(userProfile.avatar ?? '');
    }
  }, [userProfile]);

  // Reset state modal khi đóng mở
  useEffect(() => {
    if (!isEmailModalVisible) {
        setInputOldEmail('');
        setInputNewEmail('');
        setModalError('');
    }
  }, [isEmailModalVisible]);

  useEffect(() => {
    if (!isPhoneModalVisible) {
        setInputOldPhone('');
        setInputNewPhone('');
        setModalError('');
    }
  }, [isPhoneModalVisible]);

  const updateProfile = async () => {
    setIsLoading(true);
    const updatedProfiles = {
      fullName,
      email,
      phone,
      gender,
      walletAddress: userProfile?.walletAddress || undefined,
    };

    try {
      console.log("phone: ", updatedProfiles.phone);
      const response = await updateUserProfile(updatedProfiles, avatarFile);
      if (response && response.data) {
        setUserProfile(response.data);
        Alert.alert("Success", "Profile updated successfully!");
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      Alert.alert("Error", "Failed to update profile.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Sorry, we need camera roll permissions to make this work!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setAvatarUrl(asset.uri);
        const fileName = asset.uri.split('/').pop() || 'avatar.jpg';
        const match = /\.(\w+)$/.exec(fileName);
        const type = asset.mimeType || (match ? `image/${match[1]}` : `image/jpeg`);

        const fileForUpload = {
          uri: asset.uri,
          name: fileName,
          type: type,
        };
        setAvatarFile(fileForUpload);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  // Logic xác nhận đổi Email
  const handleConfirmChangeEmail = () => {
    // Kiểm tra email cũ có khớp không
    if (inputOldEmail !== userProfile?.email) {
        setModalError('Old email is incorrect');
        return;
    }
    // Kiểm tra email mới có hợp lệ không (cơ bản)
    if (!inputNewEmail || !inputNewEmail.includes('@')) {
        setModalError('Invalid new email format');
        return;
    }
    
    // Cập nhật state (chưa lưu API ngay, chờ bấm Save ở màn hình chính)
    setEmail(inputNewEmail);
    setEmailModalVisible(false);
    Alert.alert("Info", "Email updated locally. Please click SAVE to persist changes.");
  };

  // Logic xác nhận đổi Phone
  const handleConfirmChangePhone = () => {
    // Kiểm tra số điện thoại cũ
    if (inputOldPhone !== userProfile?.phone) {
        setModalError('Old phone number is incorrect');
        return;
    }
    // Kiểm tra số mới
    if (!inputNewPhone || inputNewPhone.length < 9) {
        setModalError('Invalid new phone number');
        return;
    }

    // Cập nhật state
    setPhone(inputNewPhone);
    setPhoneModalVisible(false);
    Alert.alert("Info", "Phone updated locally. Please click SAVE to persist changes.");
  };

  if (loading || (isLoading && !userProfile)) {
    return <SplashScreen />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6', paddingBottom: 40}}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            <Box p="$4">
              <Box bg="$white" borderRadius="$2xl" p="$5" shadowColor="$black" shadowOpacity={0.1} shadowRadius={8} elevation={3}>
                
                <VStack mb="$6">
                    <HStack alignItems="center" mb="$2">
                        <TouchableOpacity onPress={() => router.back()}>
                            <Icon as={ChevronLeft} size="xl" color="$coolGray900"/>
                        </TouchableOpacity>
                        <Heading ml="$4" fontSize="$lg" color="$coolGray900">Profile Settings</Heading>
                    </HStack>
                  <Text color="$coolGray500">Manage and protect your account</Text>
                </VStack>

                <VStack alignItems="center" mb="$8" borderBottomWidth={1} borderColor="$coolGray200" pb="$6">
                  <Box mb="$4" position="relative">
                      <Avatar size="2xl" bgColor="$coolGray200">
                          {avatarUrl ? (
                              <AvatarImage source={{ uri: avatarUrl }} alt="User Avatar" />
                          ) : (
                              <AvatarImage source={require('@/assets/images/default-avatar.jpg')} alt="User Avatar" />
                          )}
                      </Avatar>
                  </Box>
                  
                  <Button 
                      variant="outline" 
                      size="sm" 
                      onPress={handlePickImage} 
                      borderColor="$coolGray300"
                      mb="$3"
                  >
                      <ButtonText color="$coolGray700" fontSize="$xs">SELECT IMAGE</ButtonText>
                  </Button>
                  
                  <VStack alignItems="center">
                      <Text size="xs" color="$coolGray400">Max size: 1 MB</Text>
                      <Text size="xs" color="$coolGray400">Format: .JPEG, .PNG</Text>
                  </VStack>
                </VStack>

                <VStack space="xl">
                  
                  <FormControl>
                      <FormControlLabel mb="$2">
                          <FormControlLabelText color="$coolGray500">Full Name</FormControlLabelText>
                      </FormControlLabel>
                      <Input variant="outline" size="md">
                          <InputField 
                              placeholder="Enter your full name" 
                              value={fullName}
                              onChangeText={setFullName}
                          />
                      </Input>
                  </FormControl>

                  <FormControl>
                      <FormControlLabel>
                          <FormControlLabelText color="$coolGray500">Email</FormControlLabelText>
                      </FormControlLabel>
                      <HStack justifyContent="space-between" alignItems="center" py="$2">
                          <Text color="$coolGray900" fontSize="$md">{hideEmail(email)}</Text>
                          <Button variant="link" size="sm" onPress={() => setEmailModalVisible(true)}>
                              <ButtonText color="$blue600">Change</ButtonText>
                          </Button>
                      </HStack>
                  </FormControl>

                  <FormControl>
                      <FormControlLabel>
                          <FormControlLabelText color="$coolGray500">Phone Number</FormControlLabelText>
                      </FormControlLabel>
                      <HStack justifyContent="space-between" alignItems="center" py="$2">
                          <Text color="$coolGray900" fontSize="$md">{hidePhone(phone)}</Text>
                          <Button variant="link" size="sm" onPress={() => setPhoneModalVisible(true)}>
                              <ButtonText color="$blue600">Change</ButtonText>
                          </Button>
                      </HStack>
                  </FormControl>

                  <FormControl>
                      <FormControlLabel mb="$2">
                          <FormControlLabelText color="$coolGray500">Gender</FormControlLabelText>
                      </FormControlLabel>
                      <RadioGroup value={gender} onChange={setGender}>
                          <HStack space="xl">
                              <Radio value="male" size="md">
                                  <RadioIndicator mr="$2">
                                      <RadioIcon as={CircleIcon} />
                                  </RadioIndicator>
                                  <RadioLabel>Male</RadioLabel>
                              </Radio>
                              <Radio value="female" size="md">
                                  <RadioIndicator mr="$2">
                                      <RadioIcon as={CircleIcon} />
                                  </RadioIndicator>
                                  <RadioLabel>Female</RadioLabel>
                              </Radio>
                              <Radio value="other" size="md">
                                  <RadioIndicator mr="$2">
                                      <RadioIcon as={CircleIcon} />
                                  </RadioIndicator>
                                  <RadioLabel>Other</RadioLabel>
                              </Radio>
                          </HStack>
                      </RadioGroup>
                  </FormControl>

                  <Box mt="$4" alignItems="center">
                      <Button 
                          size="lg" 
                          variant="solid" 
                          action="primary" 
                          isDisabled={isLoading} 
                          bg="$black" 
                          $active-bg="$coolGray800"
                          onPress={updateProfile}
                          w="$32"
                      >
                          {isLoading ? <ButtonSpinner mr="$2" color="$white"/> : null}
                          <ButtonText fontWeight="$bold">SAVE</ButtonText>
                      </Button>
                  </Box>

                </VStack>
              </Box>
            </Box>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* --- MODAL CHANGE EMAIL --- */}
        <Modal
          isOpen={isEmailModalVisible}
          onClose={() => setEmailModalVisible(false)}
        >
          <ModalBackdrop />
          <ModalContent>
            <ModalHeader>
              <Heading size="lg">Change Email</Heading>
              <ModalCloseButton>
                <Icon as={CloseIcon} />
              </ModalCloseButton>
            </ModalHeader>
            <ModalBody>
              <VStack space="md">
                 <Text size="sm" color="$coolGray500">To ensure security, please enter your current email address correctly.</Text>
                 
                 <FormControl isInvalid={!!modalError && modalError.includes('Old email')}>
                    <FormControlLabel>
                        <FormControlLabelText>Old Email Address</FormControlLabelText>
                    </FormControlLabel>
                    <Input>
                        <InputField 
                            value={inputOldEmail} 
                            onChangeText={setInputOldEmail} 
                            placeholder="e.g. current@email.com"
                            autoCapitalize="none"
                        />
                    </Input>
                 </FormControl>

                 <FormControl isInvalid={!!modalError && !modalError.includes('Old email')}>
                    <FormControlLabel>
                        <FormControlLabelText>New Email Address</FormControlLabelText>
                    </FormControlLabel>
                    <Input>
                        <InputField 
                             value={inputNewEmail} 
                             onChangeText={setInputNewEmail} 
                             placeholder="New email address"
                             autoCapitalize="none"
                        />
                    </Input>
                    {modalError ? (
                        <FormControlError>
                            <FormControlErrorIcon as={AlertCircleIcon} />
                            <FormControlErrorText>{modalError}</FormControlErrorText>
                        </FormControlError>
                    ) : null}
                 </FormControl>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button
                variant="outline"
                size="sm"
                action="secondary"
                mr="$3"
                onPress={() => setEmailModalVisible(false)}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                size="sm"
                action="primary"
                onPress={handleConfirmChangeEmail}
                bg="$black"
              >
                <ButtonText>Confirm</ButtonText>
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

        {/* --- MODAL CHANGE PHONE --- */}
        <Modal
          isOpen={isPhoneModalVisible}
          onClose={() => setPhoneModalVisible(false)}
        >
          <ModalBackdrop />
          <ModalContent>
            <ModalHeader>
              <Heading size="lg">Change Phone</Heading>
              <ModalCloseButton>
                <Icon as={CloseIcon} />
              </ModalCloseButton>
            </ModalHeader>
            <ModalBody>
              <VStack space="md">
                 <Text size="sm" color="$coolGray500">To ensure security, please enter your current phone number correctly.</Text>

                 <FormControl isInvalid={!!modalError && modalError.includes('Old phone')}>
                    <FormControlLabel>
                        <FormControlLabelText>Old Phone Number</FormControlLabelText>
                    </FormControlLabel>
                    <Input>
                        <InputField 
                            value={inputOldPhone} 
                            onChangeText={setInputOldPhone} 
                            placeholder="Current phone number"
                            keyboardType="phone-pad"
                        />
                    </Input>
                 </FormControl>

                 <FormControl isInvalid={!!modalError && !modalError.includes('Old phone')}>
                    <FormControlLabel>
                        <FormControlLabelText>New Phone Number</FormControlLabelText>
                    </FormControlLabel>
                    <Input>
                        <InputField 
                             value={inputNewPhone} 
                             onChangeText={setInputNewPhone} 
                             placeholder="New phone number"
                             keyboardType="phone-pad"
                        />
                    </Input>
                    {modalError ? (
                        <FormControlError>
                            <FormControlErrorIcon as={AlertCircleIcon} />
                            <FormControlErrorText>{modalError}</FormControlErrorText>
                        </FormControlError>
                    ) : null}
                 </FormControl>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button
                variant="outline"
                size="sm"
                action="secondary"
                mr="$3"
                onPress={() => setPhoneModalVisible(false)}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                size="sm"
                action="primary"
                onPress={handleConfirmChangePhone}
                bg="$black"
              >
                <ButtonText>Confirm</ButtonText>
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

    </SafeAreaView>
  );
}
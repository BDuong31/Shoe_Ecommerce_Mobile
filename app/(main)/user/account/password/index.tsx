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
  InputSlot,
  InputIcon,
  Button,
  ButtonText,
  ButtonSpinner,
  ScrollView,
  FormControl,
  FormControlLabel,
  FormControlLabelText,
  FormControlError,
  FormControlErrorIcon,
  FormControlErrorText,
  Icon,
  AlertCircleIcon,
} from '@gluestack-ui/themed';
import { 
  ChevronLeft, 
  Eye, 
  EyeOff 
} from 'lucide-react-native';
import { router } from "expo-router";

// Import API
import { changePassword } from '@/apis/user';
import SplashScreen from '@/components/loading';
import React, { useState } from 'react';
import { z } from 'zod';

export default function ChangePasswordView() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Visibility States
  const [isShowCurrentPassword, setIsShowCurrentPassword] = useState(false);
  const [isShowNewPassword, setIsShowNewPassword] = useState(false);
  const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);

  // Error States
  const [errorCurrentPassword, setErrorCurrentPassword] = useState('');
  const [errorNewPassword, setErrorNewPassword] = useState('');
  const [errorConfirmPassword, setErrorConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    // Reset errors
    setErrorCurrentPassword('');
    setErrorNewPassword('');
    setErrorConfirmPassword('');

    if (newPassword !== confirmPassword) {
      setErrorConfirmPassword("New password and confirmation do not match");
      setIsLoading(false);
      return;
    }

    // Validation Schema
    const passwordSchema = z.object({
      currentPassword: z.string().min(8, "Current password must be at least 8 characters"),
      newPassword: z.string().min(8, "New password must be at least 8 characters"),
      confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
    }).refine((data) => data.newPassword === data.confirmPassword, {
      message: "New password and confirmation do not match",
      path: ["passwordMismatch"],
    });

    const result = passwordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!result.success) {
      result.error.issues.forEach((err) => {
        if (err.path.includes('currentPassword')) {
          setErrorCurrentPassword(err.message);
        }
        if (err.path.includes('newPassword')) {
          setErrorNewPassword(err.message);
        }
        if (err.path.includes('confirmPassword')) {
          setErrorConfirmPassword(err.message);
        }
        if (err.path.includes('passwordMismatch')) {
          setErrorConfirmPassword(err.message);
        }
        if (err.path.includes('currentPasswordMismatch')) {
          setErrorConfirmPassword(err.message);
        }
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await changePassword(currentPassword, newPassword);
      console.log(response);
      if (response) {
        // Success Logic
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        Alert.alert("Success", "Password changed successfully");
      } else {
        Alert.alert("Error", "Failed to change password, please try again");
      }
    } catch (error) {
      console.error('Error changing password:', error);
      Alert.alert("Error", "Failed to change password, please try again");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper component to avoid repetition
  const PasswordField = ({ 
    label, 
    value, 
    onChangeText, 
    isShow, 
    toggleShow, 
    error 
  }: {
    label: string, 
    value: string, 
    onChangeText: (text: string) => void, 
    isShow: boolean, 
    toggleShow: () => void, 
    error: string
  }) => (
    <FormControl isInvalid={!!error}>
        <FormControlLabel mb="$1">
            <FormControlLabelText color="$coolGray500">{label}</FormControlLabelText>
        </FormControlLabel>
        <Input variant="outline" size="md">
            <InputField 
                type={isShow ? "text" : "password"}
                placeholder={`Enter ${label.toLowerCase()}`}
                value={value}
                onChangeText={onChangeText}
            />
            <InputSlot pr="$3" onPress={toggleShow}>
                <InputIcon as={isShow ? Eye : EyeOff} color="$coolGray400"/>
            </InputSlot>
        </Input>
        <FormControlError>
            <FormControlErrorIcon as={AlertCircleIcon} />
            <FormControlErrorText>{error}</FormControlErrorText>
        </FormControlError>
    </FormControl>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <Box flex={1} bg="$coolGray100">
        
        {/* Header */}
        <HStack px="$4" py="$3" alignItems="center" bg="$white" borderBottomWidth={1} borderColor="$coolGray200">
          <TouchableOpacity onPress={() => router.back()}>
            <Icon as={ChevronLeft} size="xl" color="$coolGray900" />
          </TouchableOpacity>
          <Heading ml="$4" fontSize="$lg" color="$coolGray900">
            Change Password
          </Heading>
        </HStack>

        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={{ padding: 16 }}>
             
             {/* Description Card */}
             <Box bg="$white" p="$4" borderRadius="$lg" mb="$4" shadowColor="$black" shadowOpacity={0.05} shadowRadius={3} elevation={1}>
                <Text color="$coolGray500">
                    Manage your password to protect your account. Please use a strong password including numbers and special characters.
                </Text>
             </Box>

             {/* Form Card */}
             <Box bg="$white" p="$5" borderRadius="$xl" shadowColor="$black" shadowOpacity={0.05} shadowRadius={5} elevation={2}>
                <VStack space="xl">
                    
                    <PasswordField 
                        label="Current Password"
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                        isShow={isShowCurrentPassword}
                        toggleShow={() => setIsShowCurrentPassword(!isShowCurrentPassword)}
                        error={errorCurrentPassword}
                    />

                    <PasswordField 
                        label="New Password"
                        value={newPassword}
                        onChangeText={setNewPassword}
                        isShow={isShowNewPassword}
                        toggleShow={() => setIsShowNewPassword(!isShowNewPassword)}
                        error={errorNewPassword}
                    />

                    <PasswordField 
                        label="Confirm New Password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        isShow={isShowConfirmPassword}
                        toggleShow={() => setIsShowConfirmPassword(!isShowConfirmPassword)}
                        error={errorConfirmPassword}
                    />

                    <Box mt="$4">
                        <Button
                            size="lg"
                            variant="solid"
                            action="primary"
                            bg="$black"
                            $active-bg="$coolGray800"
                            isDisabled={isLoading}
                            onPress={handleSubmit}
                        >
                            {isLoading ? <ButtonSpinner mr="$2" color="$white"/> : null}
                            <ButtonText fontWeight="$bold">Save Changes</ButtonText>
                        </Button>
                    </Box>

                </VStack>
             </Box>
          </ScrollView>
        </KeyboardAvoidingView>
      </Box>
    </SafeAreaView>
  );
}
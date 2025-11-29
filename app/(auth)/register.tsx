import React, { useState } from 'react';
import { 
  Box, VStack, Heading, Text, Input, InputField, Button, ButtonText, 
  FormControl, FormControlLabel, FormControlLabelText, 
  Center, InputSlot, InputIcon, ScrollView, Image,
  ButtonSpinner,
  HStack,
  Pressable,
  RadioGroup,
  Radio,
  RadioIndicator,
  RadioIcon,
  RadioLabel,
  CircleIcon,
  Checkbox,
  CheckboxIndicator,
  CheckboxIcon,
  CheckboxLabel,
  CheckIcon,
  Divider
} from '@gluestack-ui/themed';
import { KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { Eye, EyeOff, Mail, Lock, User, Check, Facebook, Apple, Chrome } from 'lucide-react-native';

import { register } from '@/apis/auth';
import SplashScreen from '@/components/loading';

export default function RegisterView() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    gender: 'male' // Default value matching the web snippet logic often used
  });
  
  const [showPass, setShowPass] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // 1. Validate inputs
    if (!formData.fullName || !formData.email || !formData.password) {
        Alert.alert('Registration Failed', 'Please fill in all fields.');
        return;
    }
    if (!formData.email.includes('@')) {
        Alert.alert('Registration Failed', 'Invalid email address.');
        return;
    }
    if (formData.password.length < 6) {
        Alert.alert('Registration Failed', 'Password must be at least 6 characters.');
        return;
    }
    if (!agreeTerms) {
        Alert.alert('Registration Failed', 'You must agree to the Terms & Conditions.');
        return;
    }

    // 2. Call API
    setLoading(true);
    try {
      console.log("Attempting register with:", { ...formData });
      const response = await register({
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        gender: formData.gender
      });
      
      console.log("Register Response:", response);
      
      // 3. Success -> Navigate to Login
      Alert.alert("Success", "Account created successfully. Please login.", [
        { text: "OK", onPress: () => router.replace('/login') }
      ]);
    } catch (err: any) {
      console.log("Register Error:", err);
      Alert.alert('Registration Failed', err?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return <SplashScreen/>;
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={{ flex: 1 }}
    >
      <Box flex={1} bg="$white" safeArea>
        {/* Decorative Background Elements */}
        <Box position="absolute" top={-50} left={-50} w={200} h={200} bg="$coolGray100" borderRadius="$full" zIndex={-1} opacity={0.5} />
        <Box position="absolute" bottom={100} right={-50} w={150} h={150} bg="$blue50" borderRadius="$full" zIndex={-1} opacity={0.5} />

        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          <Box p="$6" w="100%" maxWidth={500} alignSelf="center">
            <VStack space="3xl">
              
              {/* Header Section */}
              <Center>
                <Box 
                    bg="$white" 
                    p="$4" 
                    borderRadius={8} 
                    shadowColor="$black" 
                    shadowOpacity={0.1} 
                    shadowRadius={10} 
                    elevation={5}
                    mb="$4"
                >
                    <Image 
                        source={require("../../assets/images/logo.png")} 
                        alt="Baso Kicks Logo" 
                        size="md"
                        resizeMode="contain" 
                    />
                </Box>
                <Heading size="3xl" color="$black" fontWeight="$extrabold">Register</Heading>
                <Text size="md" color="$coolGray500" fontWeight="$medium" mt="$2">Create your account</Text>
              </Center>

              {/* Register Form Section */}
              <VStack space="lg">
                
                <FormControl>
                    <FormControlLabel mb="$1">
                        <FormControlLabelText color="$coolGray800" fontWeight="$bold">Full Name</FormControlLabelText>
                    </FormControlLabel>
                    <Input size="xl" borderRadius={8} borderWidth={1} borderColor="$coolGray200" bg="$coolGray50" $focus-borderColor="$black" $focus-bg="$white">
                        <InputSlot pl="$4">
                            <InputIcon as={User} color="$coolGray400"/>
                        </InputSlot>
                        <InputField 
                            placeholder="Full Name" 
                            value={formData.fullName} 
                            onChangeText={(t) => updateField('fullName', t)}
                            pl="$3"
                            color="$coolGray800"
                        />
                    </Input>
                </FormControl>

                {/* Gender Radio Group */}
                <FormControl>
                    <FormControlLabel mb="$1">
                        <FormControlLabelText color="$coolGray800" fontWeight="$bold">Gender</FormControlLabelText>
                    </FormControlLabel>
                    <RadioGroup value={formData.gender} onChange={(val) => updateField('gender', val)}>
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

                {/* Email Input */}
                <FormControl>
                    <FormControlLabel mb="$1">
                        <FormControlLabelText color="$coolGray800" fontWeight="$bold">Login Details</FormControlLabelText>
                    </FormControlLabel>
                    <Input mb="$3" size="xl" borderRadius={8} borderWidth={1} borderColor="$coolGray200" bg="$coolGray50" $focus-borderColor="$black" $focus-bg="$white">
                        <InputSlot pl="$4">
                            <InputIcon as={Mail} color="$coolGray400"/>
                        </InputSlot>
                        <InputField 
                            placeholder="Email" 
                            value={formData.email} 
                            onChangeText={(t) => updateField('email', t)}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            pl="$3"
                            color="$coolGray800"
                        />
                    </Input>

                    <Input size="xl" borderRadius={8} borderWidth={1} borderColor="$coolGray200" bg="$coolGray50" $focus-borderColor="$black" $focus-bg="$white">
                        <InputSlot pl="$4">
                            <InputIcon as={Lock} color="$coolGray400"/>
                        </InputSlot>
                        <InputField 
                            type={showPass ? "text" : "password"} 
                            placeholder="Password"
                            value={formData.password}
                            onChangeText={(t) => updateField('password', t)}
                            pl="$3"
                            color="$coolGray800"
                        />
                        <InputSlot pr="$4" onPress={() => setShowPass(!showPass)}>
                            <InputIcon as={showPass ? Eye : EyeOff} color="$coolGray400"/>
                        </InputSlot>
                    </Input>
                </FormControl>

                {/* Terms Checkbox */}
                <VStack space="sm" mt="$2">
                    <Checkbox size="sm" isInvalid={false} isDisabled={false} value="terms" isChecked={agreeTerms} onChange={setAgreeTerms}>
                        <CheckboxIndicator mr="$2">
                            <CheckboxIcon as={CheckIcon} />
                        </CheckboxIndicator>
                        <CheckboxLabel color="$coolGray600" lineHeight="$xs">
                            I agree to the Terms & Conditions and Privacy Policy.
                        </CheckboxLabel>
                    </Checkbox>
                    
                    <Checkbox size="sm" isInvalid={false} isDisabled={false} value="keepLogged">
                        <CheckboxIndicator mr="$2">
                            <CheckboxIcon as={CheckIcon} />
                        </CheckboxIndicator>
                        <CheckboxLabel color="$coolGray600" lineHeight="$xs">
                            Keep me logged in.
                        </CheckboxLabel>
                    </Checkbox>
                </VStack>

                {/* Register Button */}
                <Button 
                  size="xl" 
                  mt="$2" 
                  bg="$black" 
                  borderRadius={8}
                  isDisabled={loading} 
                  onPress={handleRegister}
                  $active-bg="$coolGray800"
                  shadowColor="$black"
                  shadowOpacity={0.2}
                  shadowRadius={4}
                  elevation={3}
                >
                  <ButtonText fontWeight="$bold" fontSize="$lg">Register</ButtonText>
                </Button>

                {/* Login Link */}
                <Center>
                  <Text size="md" color="$coolGray600">
                    Already have an account?{' '}
                  </Text>
                  <Link href="/login">
                      <Text color="$black" fontWeight="$extrabold" size="md" textDecorationLine="underline">Login here</Text>
                  </Link>
                </Center>
              </VStack>

            </VStack>
          </Box>
        </ScrollView>
      </Box>
    </KeyboardAvoidingView>
  );
}
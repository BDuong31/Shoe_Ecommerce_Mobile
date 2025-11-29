import React, { useState } from 'react';
import { 
  Box, VStack, Heading, Text, Input, InputField, Button, ButtonText, 
  FormControl, FormControlLabel, FormControlLabelText, 
  Center, InputSlot, InputIcon, ScrollView, Image,
  ButtonSpinner,
  HStack,
  Pressable
} from '@gluestack-ui/themed';
import { KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react-native';

// Import API & Context
import { useAuth } from '@/context/auth-context';
import { login } from '@/apis/auth';
import SplashScreen from '@/components/loading';

export default function LoginView() {
  const { setToken } = useAuth(); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Validate inputs
    if (!email || !password) {
        Alert.alert('Login Failed', 'Please fill in all fields.');
        return;
    }
    if (!email.includes('@')) {
        Alert.alert('Login Failed', 'Invalid email address.');
        return;
    }
    if (password.length < 6) {
        Alert.alert('Login Failed', 'Password must be at least 6 characters.');
        return;
    }

    setLoading(true);
    try {
      console.log("Attempting login with:", { email });
      const response = await login({ email, password });
      
      console.log("Login Response:", response);
      if (response) {
          setToken(response);
          router.replace('/'); 
      }
    } catch (err) {
      console.log("Login Error:", err);
      Alert.alert('Login Failed', 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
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
        <Box position="absolute" top={-50} right={-50} w={200} h={200} bg="$coolGray100" borderRadius="$full" zIndex={-1} opacity={0.5} />
        <Box position="absolute" bottom={50} left={-50} w={150} h={150} bg="$blue50" borderRadius="$full" zIndex={-1} opacity={0.5} />

        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          <Box p="$6" w="100%" maxWidth={500} alignSelf="center">
            <VStack space="4xl">
              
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
                <Heading size="3xl" color="$black" fontWeight="$extrabold">Baso Kicks</Heading>
                <Text size="md" color="$coolGray500" fontWeight="$medium" mt="$2">Welcome back!</Text>
              </Center>

              {/* Login Form Section */}
              <VStack space="xl">
                
                {/* Email Input */}
                <FormControl>
                    <FormControlLabel mb="$2">
                        <FormControlLabelText color="$coolGray800" fontWeight="$bold">Email Address</FormControlLabelText>
                    </FormControlLabel>
                    <Input size="xl" borderRadius={8} borderWidth={1} borderColor="$coolGray200" bg="$coolGray50" $focus-borderColor="$black" $focus-bg="$white">
                        <InputField 
                            placeholder="Enter your email" 
                            value={email} 
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            pl="$3"
                            color="$coolGray800"
                        />
                    </Input>
                </FormControl>

                <FormControl>
                    <FormControlLabel mb="$2">
                        <FormControlLabelText color="$coolGray800" fontWeight="$bold">Password</FormControlLabelText>
                    </FormControlLabel>
                    <Input size="xl" borderRadius={8} borderWidth={1} borderColor="$coolGray200" bg="$coolGray50" $focus-borderColor="$black" $focus-bg="$white">
                        <InputField 
                            type={showPass ? "text" : "password"} 
                            placeholder="Enter your password"
                            value={password}
                            onChangeText={setPassword}
                            pl="$3"
                            color="$coolGray800"
                        />
                        <InputSlot pr="$4" onPress={() => setShowPass(!showPass)}>
                            <InputIcon as={showPass ? Eye : EyeOff} color="$coolGray400"/>
                        </InputSlot>
                    </Input>
                </FormControl>

                {/* Login Button */}
                <Button 
                  size="xl" 
                  mt="$4" 
                  bg="$black" 
                  borderRadius={8}
                  isDisabled={loading} 
                  onPress={handleLogin}
                  $active-bg="$coolGray800"
                  shadowColor="$black"
                  shadowOpacity={0.2}
                  shadowRadius={4}
                  elevation={3}
                >
                  {loading && <ButtonSpinner mr="$2" color="$white"/>}
                  <ButtonText fontWeight="$bold" fontSize="$lg">Login</ButtonText>
                </Button>

                {/* Divider Text */}
                <HStack alignItems="center" justifyContent="center" mt="$2">
                    <Box h={1} flex={1} bg="$coolGray200" />
                    <Text mx="$3" color="$coolGray400" size="sm" fontWeight="$medium">OR</Text>
                    <Box h={1} flex={1} bg="$coolGray200" />
                </HStack>

                {/* Register Link */}
                <Center>
                  <Text size="md" color="$coolGray600">
                    Don't have an account?{' '}
                  </Text>
                  <Link href="/register">
                      <Text color="$black" fontWeight="$extrabold" size="md" textDecorationLine="underline">Create an account</Text>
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
import React from 'react';
import { Platform } from 'react-native';
import {
  Box,
  Text,
  VStack,
  HStack,
  Heading,
  Avatar,
  AvatarImage,
  AvatarFallbackText,
  Icon,
  Pressable,
  ScrollView,
  Divider,
  Button,
  ButtonText,
} from '@gluestack-ui/themed';
import { 
  User, 
  MapPin, 
  Lock, 
  ShoppingBag, 
  Ticket, 
  Heart, 
  ChevronRight, 
  LogOut 
} from 'lucide-react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

// Import Context để lấy dữ liệu User hiển thị tóm tắt
import { useUserProfile } from "@/context/user-context";

// Giả định sử dụng Expo Router. Nếu dùng React Navigation thường, đổi thành useNavigation()
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth-context';

// Component hiển thị từng dòng menu
const MenuItem = ({ icon: IconComponent, label, onPress, showBorder = true, textColor = "$coolGray800" }: any) => {
  return (
    <Pressable onPress={onPress}>
      {({ isPressed }) => (
        <Box 
          bg={isPressed ? "$coolGray100" : "$transparent"} 
          py="$4"
        >
          <HStack justifyContent="space-between" alignItems="center">
            <HStack space="md" alignItems="center">
              <Box bg="$coolGray50" p="$2" borderRadius="$full">
                <Icon as={IconComponent} size="md" color={textColor === "$red600" ? "$red600" : "$coolGray600"} />
              </Box>
              <Text color={textColor} size="md" fontWeight="$medium">{label}</Text>
            </HStack>
            <Icon as={ChevronRight} size="sm" color="$coolGray400" />
          </HStack>
          {showBorder && <Divider mt="$4" bg="$coolGray100" />}
        </Box>
      )}
    </Pressable>
  );
};

export default function UserIndex() {
  const { userProfile } = useUserProfile();
  const { setToken } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    setToken(null);
    router.replace('/login');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6', paddingBottom: 40}}>
      <Box flex={1} bg="$coolGray100">
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          
          {/* Header Title */}
          <Box px="$4" py="$4">
            <Heading size="xl">Account</Heading>
          </Box>

          {/* User Info Card (Tóm tắt) */}
          <Box px="$4" mb="$6">
            <Pressable onPress={() => router.push('/user/account/profile')}>
              <Box bg="$white" p="$4" borderRadius="$2xl" shadowColor="$black" shadowOpacity={0.05} shadowRadius={5} elevation={2}>
                <HStack space="md" alignItems="center">
                  <Avatar size="lg" bgColor="$coolGray200">
                    {userProfile?.avatar ? (
                      <AvatarImage source={{ uri: userProfile.avatar }} alt="User Avatar" />
                    ) : (
                      <AvatarImage source={require('@/assets/images/default-avatar.jpg')} alt="User Avatar" />
                    )}
                  </Avatar>
                  <VStack>
                    <Heading size="sm">{userProfile?.fullName || "Guest User"}</Heading>
                    <Text size="sm" color="$coolGray500">{userProfile?.email || "No email"}</Text>
                  </VStack>
                  <Box flex={1} alignItems="flex-end">
                    <Icon as={ChevronRight} size="md" color="$coolGray400" />
                  </Box>
                </HStack>
              </Box>
            </Pressable>
          </Box>

          {/* Menu Section 1: Settings & Personal Info */}
          <Box px="$4" mb="$6">
            <Text size="xs" fontWeight="$bold" color="$coolGray500" mb="$2" ml="$1" textTransform="uppercase">
              Settings
            </Text>
            <Box bg="$white" px="$4" borderRadius="$2xl" shadowColor="$black" shadowOpacity={0.05} shadowRadius={5} elevation={2}>
              
              <MenuItem 
                icon={User} 
                label="Profile Information" 
                onPress={() => router.push('/user/account/profile')} // Dẫn tới ProfileView.tsx
              />
              
              <MenuItem 
                icon={MapPin} 
                label="Address Book" 
                onPress={() => router.push('/user/account/addresses')} 
              />
              
              <MenuItem 
                icon={Lock} 
                label="Change Password" 
                onPress={() => router.push('/user/account/password')} 
                showBorder={false}
              />
            </Box>
          </Box>

          {/* Menu Section 2: Shopping */}
          <Box px="$4" mb="$6">
            <Text size="xs" fontWeight="$bold" color="$coolGray500" mb="$2" ml="$1" textTransform="uppercase">
              My Shopping
            </Text>
            <Box bg="$white" px="$4" borderRadius="$2xl" shadowColor="$black" shadowOpacity={0.05} shadowRadius={5} elevation={2}>
              
              <MenuItem 
                icon={ShoppingBag} 
                label="My Purchases" 
                onPress={() => router.push('/user/purchase')} 
              />
              
              <MenuItem 
                icon={Heart} 
                label="Wishlist" 
                onPress={() => router.push('/user/wishlist')} 
              />

              <MenuItem 
                icon={Ticket} 
                label="My Vouchers" 
                onPress={() => router.push('/user/vouchers')} 
                showBorder={false}
              />
            </Box>
          </Box>

          <Box px="$4">
             <Button 
                variant="outline" 
                action="negative" 
                size="lg" 
                onPress={handleLogout}
                borderColor="$white"
                bg="$white"
             >
                <ButtonText color="$red600" fontWeight="$bold">Log Out</ButtonText>
                <Icon as={LogOut} ml="$2" color="$red600" />
             </Button>
          </Box>

        </ScrollView>
      </Box>
    </SafeAreaView>
  );
}
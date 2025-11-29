import React, { useState, useEffect } from 'react';
import { Alert, TouchableOpacity, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Box,
  Text,
  VStack,
  HStack,
  Heading,
  Icon,
  Input,
  InputField,
  Button,
  ButtonText,
  ButtonSpinner,
  ScrollView,
  Center,
  Pressable,
  Divider,
  Badge,
  BadgeText
} from '@gluestack-ui/themed';
import { 
  ChevronLeft, 
  Ticket, 
  Percent, 
  DollarSign, 
  Calendar,
  Copy
} from 'lucide-react-native';
import { router } from "expo-router";
import * as Clipboard from 'expo-clipboard';

// Import API
import { getUserCoupons, createUserCoupon } from '@/apis/user';
import { getCouponByCondition, getCouponById } from '@/apis/coupon';

// Import Context
import { useUserProfile } from '@/context/user-context';

// Import Interfaces
import { IUserCoupon, IUserCouponCreate } from '@/interfaces/user';
import { ICoupon, ICouponCondition } from '@/interfaces/coupon';

// Loading Component
import SplashScreen from '@/components/loading';

const VoucherCardItem = ({ userCoupon, coupon }: { userCoupon: IUserCoupon, coupon: ICoupon }) => {
    const isAvailable = userCoupon.status === 'available';
    const isExpired = userCoupon.status === 'expired';
    const isUsed = userCoupon.status === 'used';

    const bgColor = isAvailable ? "#68D391" : isExpired ? "$red50" : "#F472B6"; 
    const bgSideColor = isAvailable ? "#48BB78" : isExpired ? "$red200" : "#EC4899";
    const lineColor = isAvailable ? "#2F855A" : isExpired ? "$red" : "#DB2777";
    const iconColor = isAvailable ? "#276749" : isExpired ? "$red500" : "#BE185D";
    const opacity = isAvailable ? 1 : 0.6;
    const handleCopy = async () => {
        if (isAvailable) {
            await Clipboard.setStringAsync(coupon.code);
            Alert.alert("Copied", `Voucher code ${coupon.code} copied to clipboard`);
        }
    };

    return (
        <Box 
            bg="$white" 
            borderRadius="$xl" 
            borderWidth={1} 
            borderColor={bgSideColor}
            mb="$4" 
            opacity={opacity}
            shadowColor="$black"
            shadowOpacity={0.05}
            shadowRadius={3}
            elevation={1}
            overflow="hidden"
        >
            <HStack>
                <Box 
                    w={80} 
                    bg={bgSideColor}
                    justifyContent="center" 
                    alignItems="center"
                    borderRightWidth={1}
                    borderColor={lineColor}
                    style={{ borderStyle: 'dashed' }}
                >
                    <Icon 
                        as={coupon.type === 'percent' ? Percent : DollarSign} 
                        size="xl" 
                        color={iconColor} 
                    />
                </Box>

                <VStack p="$3" flex={1} space="xs" bg={bgColor}>
                    <HStack justifyContent="space-between" alignItems="flex-start">
                        <Badge 
                            size="sm" 
                            variant="solid" 
                            action={isAvailable ? "success" : isExpired ? "error" : "warning"} 
                            borderRadius="$sm"
                            alignSelf="flex-start"
                            mb="$1"
                        >
                            <BadgeText textTransform="capitalize">{userCoupon.status}</BadgeText>
                        </Badge>
                        
                        {isAvailable && (
                            <Pressable onPress={handleCopy}>
                                <Icon as={Copy} size="xs" color={iconColor} />
                            </Pressable>
                        )}
                    </HStack>

                    <Heading size="sm" numberOfLines={1}>{coupon.name}</Heading>
                    <Text size="xs" color="$coolGray500" numberOfLines={2}>{coupon.description}</Text>
                    
                    <Divider my="$1" bg={lineColor}/>
                    
                    <HStack justifyContent="space-between" alignItems="center">
                        <HStack space="xs" alignItems="center">
                            <Icon as={Ticket} size="2xs" color="$coolGray400" />
                            <Text size="xs" fontWeight="$bold" color="$coolGray700">{coupon.code}</Text>
                        </HStack>
                        <HStack space="xs" alignItems="center">
                            <Icon as={Calendar} size="2xs" color="$coolGray400" />
                            <Text size="xs" color="$coolGray500">
                                {new Date(coupon.expiryDate).toLocaleDateString()}
                            </Text>
                        </HStack>
                    </HStack>
                </VStack>
            </HStack>
        </Box>
    );
};

export default function VouchersView() {
  const { userProfile } = useUserProfile();
  const [vouchers, setVouchers] = useState<IUserCoupon[]>([]);
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [activeTab, setActiveTab] = useState('Available');
  const tabs = ['Available', 'Used', 'Expired'];
  const [newCode, setNewCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  // --- API Functions ---

  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const response = await getUserCoupons();
      setVouchers(response);
    } catch (error) {
      console.error('Failed to fetch vouchers:', error);
    } finally {
      setLoading(false);
    }
  }

  const fetchCoupons = async (couponId: string) => {
    try {
      const response = await getCouponById(couponId);
      return response;
    } catch (error) {
      console.error('Failed to fetch coupons:', error);
    }
  }

  const fetchCouponsByCondition = async (condition: ICouponCondition) => {
    try {
      const response = await getCouponByCondition(condition);
      return response;
    } catch (error) {
      console.error('Failed to fetch coupons by condition:', error);
    }
  }

  const fetchCreateUserCoupon = async (dto: IUserCouponCreate) => {
    try {
      const response = await createUserCoupon(dto);
      return response;
    } catch (error) {
      console.error('Failed to create user coupon:', error);
      throw error;
    }
  }

  // --- Effects ---

  useEffect(() => {
    fetchVouchers();
  }, []);

  useEffect(() => {
    const loadCoupons = async () => {
      // Use map to fetch parallel if possible, or keep simple loop
      const loadedCoupons: ICoupon[] = [];
      // To avoid fetching duplicates, maybe check if we already have it
      // For simplicity, following original logic structure
      for (const voucher of vouchers) {
        // Simple cache check could go here
        const coupon = await fetchCoupons(voucher.couponId);
        if (coupon) {
          loadedCoupons.push(coupon);
        }
      }
      setCoupons(loadedCoupons);
    };
    
    if (vouchers.length > 0) {
        loadCoupons();
    }
  }, [vouchers]);

  // --- Logic ---

  const filteredVouchers = vouchers.filter(v => 
    v.status === activeTab.toLowerCase()
  );

  const handleAddVoucher = async () => {
    Keyboard.dismiss();
    if (!newCode.trim()) {
      Alert.alert('Error', 'Please enter a voucher code');
      return;
    }
    
    setAdding(true);
    try {
      const data = await fetchCouponsByCondition({ code: newCode.trim() });
      if (!data || data.length === 0) {
        Alert.alert('Error', 'Invalid voucher code');
        setNewCode('');
        setAdding(false);
        return;
      }

      const coupon = data[0];

      if (coupons?.some(v => v.code === coupon.code)) {
        Alert.alert('Warning', 'Voucher code already in your wallet');
        setNewCode('');
        setAdding(false);
        return;
      }

      const newVoucher: IUserCouponCreate = {
        userId: userProfile?.id || '',
        couponId: coupon.id,
      };

      await fetchCreateUserCoupon(newVoucher);
      Alert.alert('Success', 'Voucher added successfully');

      // Refresh list
      await fetchVouchers();
      // Reset input
      setNewCode('');
    } catch (error) {
      Alert.alert('Error', 'Error adding voucher');
    } finally {
      setAdding(false);
    }
  }

  if (loading && vouchers.length === 0) {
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
          <Heading ml="$4" fontSize="$lg" color="$coolGray900">
            My Vouchers
          </Heading>
        </HStack>

        <ScrollView contentContainerStyle={{ padding: 16 }}>
            
            {/* Input Section */}
            <Box bg="$white" p="$4" borderRadius="$xl" mb="$6" shadowColor="$black" shadowOpacity={0.05} shadowRadius={4} elevation={2}>
                <Text fontWeight="$bold" mb="$2" color="$coolGray700">Add Voucher Code</Text>
                <HStack space="md">
                    <Input flex={1} variant="outline" size="md">
                        <InputField 
                            placeholder="Enter code" 
                            value={newCode}
                            onChangeText={setNewCode}
                            autoCapitalize="characters"
                        />
                    </Input>
                    <Button 
                        onPress={handleAddVoucher} 
                        isDisabled={adding}
                        bg="$black"
                        $active-bg="$coolGray800"
                    >
                        {adding && <ButtonSpinner mr="$2" color="$white"/>}
                        <ButtonText>Add</ButtonText>
                    </Button>
                </HStack>
            </Box>

            {/* Tabs */}
            <Box mb="$4">
                <HStack bg="$white" borderRadius="$lg" p="$1">
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab;
                        return (
                            <Pressable 
                                key={tab} 
                                flex={1} 
                                py="$2" 
                                bg={isActive ? "$black" : "$transparent"}
                                borderRadius="$md"
                                onPress={() => setActiveTab(tab)}
                                alignItems="center"
                            >
                                <Text 
                                    color={isActive ? "$white" : "$coolGray500"} 
                                    fontWeight={isActive ? "$bold" : "$medium"}
                                    size="sm"
                                >
                                    {tab}
                                </Text>
                            </Pressable>
                        )
                    })}
                </HStack>
            </Box>

            <VStack space="sm">
                {filteredVouchers.length > 0 ? (
                    filteredVouchers.map(v => {
                        const coupon = coupons.find(c => c.id === v.couponId);
                        if (!coupon) return null;
                        return <VoucherCardItem key={v.id} userCoupon={v} coupon={coupon} />  
                    })
                ) : (
                    <Center py="$10">
                        <Icon as={Ticket} size="4xl" color="$coolGray300" mb="$4"/>
                        <Text color="$coolGray500">You have no {activeTab.toLowerCase()} vouchers.</Text>
                    </Center>
                )}
            </VStack>

            {/* Bottom Padding */}
            <Box h={40} />
            
        </ScrollView>
      </Box>
    </SafeAreaView>
  );
}
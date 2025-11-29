import React, { useState, useEffect } from 'react';
import { Alert, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Box,
  Text,
  VStack,
  HStack,
  Heading,
  ScrollView,
  Icon,
  Pressable,
  Image,
  Divider,
  Center,
  Spinner
} from '@gluestack-ui/themed';
import { ChevronLeft, Package, CreditCard, ShoppingBag, Clock, CheckCircle, XCircle, Truck } from 'lucide-react-native';
import { router } from "expo-router";
import { OrderCardItem } from '@/components/order/orderItem';

// Import API
import { getOrderItemsByOrderId, getOrders } from '@/apis/order';
import { getPaymentByOrderId } from '@/apis/payment';
import { getVariantById } from '@/apis/variant';

// Import Interfaces
import { IOrder, IOrderItem } from '@/interfaces/order';
import { IProductVariant } from '@/interfaces/variant';
import { IPayment } from '@/interfaces/payment';
import { IConditionalImage, IImage } from '@/interfaces/image';
import { getImages } from '@/apis/image';
import SplashScreen from '@/components/loading';
// Helper: Status Color Mapping
const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'processing': return '$blue600';
    case 'shipped': return '$orange600';
    case 'delivered': return '$green600';
    case 'completed': return '$green600';
    case 'canceled': return '$red600';
    default: return '$coolGray600';
  }
};

const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'processing': return Package;
      case 'shipped': return Truck;
      case 'delivered': return CheckCircle;
      case 'completed': return CheckCircle;
      case 'canceled': return XCircle;
      default: return Clock;
    }
};

export default function PurchaseView() {
  const [orders, setOrders] = useState<IOrder[] | null>(null);
  const [listOrder, setListOrder] = useState<IOrder[] | null>(null);
  const [orderItemsMap, setOrderItemsMap] = useState<Map<string, IOrderItem[]>>(new Map());
  const [variantMap, setVariantMap] = useState<Map<string, IProductVariant>>(new Map());
  const [paymentsMap, setPaymentsMap] = useState<Map<string, IPayment>>(new Map());
  
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'To Pay', 'To Ship', 'To Receive', 'Completed', 'Canceled'];
  // Mapping display tabs to actual status values in DB
  const hiddenTabs = ['all', 'Processing', 'Shipped', 'Delivered', 'Completed', 'Canceled'];
  
  const [loading, setLoading] = useState(true);
  const [loadingData, setLoadingData] = useState(false);

  const fetchedOrders = async () => {
    setLoading(true);
    try {
      const response = await getOrders();
      setOrders(response);
      // Initialize listOrder with all orders initially
      setListOrder(response); 
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }

  const fetchOrderItemsByOrderId = async (id: string) => {
    try {
      const response = await getOrderItemsByOrderId(id);
      return response;
    } catch (error) {
      console.error('Error fetching order items by order ID:', error);
      return null;
    }
  }

  const fetchVariant = async (id: string) => {
    try {
      const response = await getVariantById(id);
      return response;
    } catch (error) {
      console.error('Error fetching variant by ID:', error);
      return null;
    }
  }

  const fetchePaymentById = async (id: string) => {
    try {
      const response = await getPaymentByOrderId(id);
      return response;
    } catch (error) {
      console.error('Error fetching payment by order ID:', error);
      return null;
    }
  }

  useEffect(() => {
    fetchedOrders();
  }, []);

  // Fetch detailed data when orders are loaded
  useEffect(() => {
    const fetchData = async () => {
      if (orders && orders.length > 0) {
        setLoadingData(true);
        const orderItemsMapTemp = new Map<string, IOrderItem[]>();
        const variantMapTemp = new Map<string, IProductVariant>();
        const paymentsMapTemp = new Map<string, IPayment>();

        for (const order of orders) {
          // 1. Fetch Items
          const orderItems = await fetchOrderItemsByOrderId(order.id);
          if (orderItems) {
            orderItemsMapTemp.set(order.id, orderItems);

            // 2. Fetch Variants for items
            for (const item of orderItems) {
              if (!variantMapTemp.has(item.variantId)) {
                const variant = await fetchVariant(item.variantId);
                if (variant) {
                  variantMapTemp.set(item.variantId, variant);
                }
              }
            }
          }

          // 3. Fetch Payment
          const payment = await fetchePaymentById(order.id);
          if (payment && payment.length > 0) {
            paymentsMapTemp.set(order.id, payment[0]);
          }
        }

        setOrderItemsMap(orderItemsMapTemp);
        setVariantMap(variantMapTemp);
        setPaymentsMap(paymentsMapTemp);
        setLoadingData(false);
      }
    };

    fetchData();
  }, [orders]);

  // Filter Logic
  useEffect(() => {
    if (!orders) return;
    
    console.log('Filtering for tab:', activeTab);
    const index = tabs.findIndex(tab => tab === activeTab);
    
    if (activeTab === 'All') {
      setListOrder(orders);
    } else {
      const targetStatus = hiddenTabs[index]; 
      const filtered = orders.filter(order => order.status === targetStatus);
      setListOrder(filtered);
    }
  }, [activeTab, orders]);

  if (loading) {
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
            My Purchases
          </Heading>
        </HStack>

        {/* Tab Bar - Horizontal Scroll */}
        <Box bg="$white" pb="$2">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
                <HStack space="lg" pt="$3">
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab;
                        return (
                            <Pressable key={tab} onPress={() => setActiveTab(tab)} pb="$2" borderBottomWidth={isActive ? 2 : 0} borderColor="$black">
                                <Text 
                                    color={isActive ? "$black" : "$coolGray500"} 
                                    fontWeight={isActive ? "$bold" : "$normal"}
                                    fontSize="$md"
                                >
                                    {tab}
                                </Text>
                            </Pressable>
                        );
                    })}
                </HStack>
            </ScrollView>
        </Box>

        {/* Order List */}
        {loading ? (
             <Center flex={1}>
                <Spinner size="large" color="$black"/>
             </Center>
        ) : (
            <ScrollView contentContainerStyle={{ padding: 16 }}>
                {listOrder && listOrder.map(order => {
                    const orderItems = orderItemsMap.get(order.id) ?? [];
                    const variantMapFiltered = new Map<string, IProductVariant>();
                    orderItems.forEach(item => {
                        const variant = variantMap.get(item.variantId);
                        if (variant) {
                            variantMapFiltered.set(item.variantId, variant);
                        }
                    });
                    const payment = paymentsMap.get(order.id);
                    
                    return (
                        <OrderCardItem 
                            key={order.id} 
                            order={order} 
                            orderItems={orderItems} 
                            variantMap={variantMapFiltered} 
                            payment={payment} 
                        />
                    );
                })}

                {(!listOrder || listOrder.length === 0) && (
                    <Center py="$10">
                        <Icon as={ShoppingBag} size="4xl" color="$coolGray300" mb="$4"/>
                        <Text color="$coolGray500">You have no orders in this category.</Text>
                    </Center>
                )}
                
                <Box h={50} />
            </ScrollView>
        )}

      </Box>
    </SafeAreaView>
  );
}
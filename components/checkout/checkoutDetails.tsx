import React from 'react';
import { Box, VStack, HStack, Text, Heading, ScrollView } from '@gluestack-ui/themed';
import { IProductVariant } from '@/interfaces/variant';
import { ICartItem } from '@/interfaces/cart';
import CartItem from '@/components/cart/CartItem';

type CheckoutDetailsProps = {
    cartTotal: number | undefined;
    cartCount?: number | undefined; // Fix type optional
    deliveryFee: number | undefined;
    voucherDiscount?: number | undefined;
    totalAfterDiscount?: number | undefined;
    variantMap: Record<string, IProductVariant>;
    cartItem?: ICartItem[]; // Cần truyền list item vào để render
} 

const CheckoutDetails = ({ 
    cartTotal, 
    cartCount = 0, 
    deliveryFee, 
    voucherDiscount, 
    totalAfterDiscount, 
    variantMap,
    cartItem = []
}: CheckoutDetailsProps) => {
  
    return (
        <VStack space="xl">
            {/* 1. Order Summary Box */}
            <Box bg="$coolGray50" p="$4" borderRadius="$xl">
                <Heading size="md" mb="$3">Tóm tắt đơn hàng</Heading>
                <VStack space="sm">
                    <HStack justifyContent="space-between">
                        <Text color="$coolGray600">{cartCount} sản phẩm</Text> 
                        <Text fontWeight="bold">${cartTotal?.toFixed(2)}</Text>
                    </HStack>
                    <HStack justifyContent="space-between">
                        <Text color="$coolGray600">Phí vận chuyển</Text>
                        <Text fontWeight="bold">${deliveryFee?.toFixed(2)}</Text>
                    </HStack>
                    <HStack justifyContent="space-between">
                        <Text color="$coolGray600">Giảm giá</Text>
                        <Text fontWeight="bold" color="$green600">
                            {voucherDiscount ? `-$${voucherDiscount.toFixed(2)}` : '$0.00'}
                        </Text>
                    </HStack>
                    <Box h={1} bg="$coolGray200" my="$2" />
                    <HStack justifyContent="space-between">
                        <Heading size="md">Tổng cộng</Heading>
                        <Heading size="md" color="$blue600">${totalAfterDiscount?.toFixed(2)}</Heading>
                    </HStack>
                </VStack>
            </Box>

            {/* 2. Order Items List */}
            <Box bg="$coolGray50" p="$4" borderRadius="$xl" flex={1}>
                <Heading size="md" mb="$3">Chi tiết sản phẩm</Heading>
                <ScrollView nestedScrollEnabled={true} style={{ maxHeight: 300 }}>
                    <VStack space="md">
                        {cartItem?.map((item, idx) => (
                            <CartItem 
                                key={idx} 
                                item={item} 
                                variant={variantMap[item.variantId]} 
                                type='checkout' // Mode chỉ xem
                            />
                        ))}
                    </VStack>
                </ScrollView>
            </Box>
        </VStack>
    );
};

export default CheckoutDetails;
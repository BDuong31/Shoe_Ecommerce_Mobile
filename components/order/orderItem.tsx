import React from 'react';
import {
    Box,
    Text,
    VStack,
    HStack,
    Icon,
    Image,
    Divider,
} from '@gluestack-ui/themed';
import { ShoppingBag, Package, Truck, CheckCircle, XCircle } from 'lucide-react-native';

import { IOrder } from '@/interfaces/order';
import { IOrderItem } from '@/interfaces/order';
import { IProductVariant } from '@/interfaces/variant';
import { IPayment } from '@/interfaces/payment';
import { IConditionalImage } from '@/interfaces/image';
import { IImage } from '@/interfaces/image';

import { getImages } from '@/apis/image';
import SplashScreen from '@/components/loading';
import { Pressable } from 'react-native';
import { router } from "expo-router";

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
        default: return Package;
    }
};

export const OrderCardItem = ({ 
    order, 
    orderItems, 
    variantMap, 
    payment 
}: { 
    order: IOrder, 
    orderItems: IOrderItem[], 
    variantMap: Map<string, IProductVariant>, 
    payment?: IPayment 
}) => {
    const totalAmount = payment?.amount || 0; 
    const [imageList, setImageList] = React.useState<IImage[] | null>(null);
    const [loading, setLoading] = React.useState(false);

    const goToOrderDetail = () => {
        router.push(`/user/purchase/order/${order.id}`);
    };

    const goToProductDetail = (productId: string) => {
        router.push(`/product/${productId}`);
    };


    React.useEffect(() => {
    const fetchImageList = async () => {
        setLoading(true);
        try {
        const results = await Promise.all(
            orderItems.map(async (item) => {
            const dto: IConditionalImage = {
                refId: variantMap.get(item.variantId)?.productId || "",
                type: "product",
                isMain: true,
            };

            try {
                return await getImages(dto);
            } catch (error) {
                console.error(
                "Error fetching images for product ID:",
                item.variantId,
                error
                );
                return [];
            }
            })
        );

        const images = results.flat(); // flatten array of arrays
        setImageList(images);
        console.log("imageList", images);
        } catch (err) {
        console.error("Error fetching image list:", err);
        } finally {
        setLoading(false);
        }
    };

    fetchImageList();
    }, [variantMap, orderItems]);

    if (loading) {
        return <SplashScreen />
    }
    
    return (
        <Pressable onPress={goToOrderDetail}>
            <Box 
                bg="$white" p="$4" borderRadius="$xl" mb="$4"
                shadowColor="$black" shadowOpacity={0.05} shadowRadius={4} elevation={2}
            >

                {/* Header */}
                <HStack justifyContent="space-between" alignItems="center" mb="$3">
                    <HStack space="sm" alignItems="center">
                        <Icon 
                            as={getStatusIcon(order.status)} 
                            size="md" 
                            color={getStatusColor(order.status)} 
                        />
                        <Text fontWeight="$medium" color={getStatusColor(order.status)}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Text>
                    </HStack>
                    <Text size="sm" color="$coolGray500">
                        Order #{order.id.substring(0, 12).toUpperCase()}...
                    </Text>
                </HStack>

                <Divider bg="$coolGray100" mb="$3" />

                <VStack space="md" mb="$3">
                {orderItems.map((item) => {
                    const variant = variantMap.get(item.variantId);
                    const productId = variant?.productId;
                    const image = imageList?.find(img => img.refId === productId);

                    return (
                        <Pressable
                            key={item.id}
                            onPress={(e) => {
                                e.stopPropagation();  // 🔥 Quan trọng
                                goToProductDetail(productId);
                            }}
                        >
                            <HStack space="md" alignItems="flex-start">
                                <Box bg="$coolGray100" borderRadius="$md" p="$1">
                                    <Image
                                        source={{ uri: image?.url }}
                                        alt={variant?.product?.productName}
                                        size="xs"
                                        borderRadius="$xs"
                                    />
                                </Box>

                                <VStack flex={1}>
                                    <Text fontWeight="$medium">
                                        {variant?.product?.productName}
                                    </Text>
                                    <Text size="xs" color="$coolGray500">
                                        {variant?.variantName}
                                    </Text>
                                    <HStack justifyContent="space-between" mt="$1">
                                        <Text size="xs">x{item.quantity}</Text>
                                        <Text size="sm" fontWeight="$bold">
                                            ${variant?.product?.price}
                                        </Text>
                                    </HStack>
                                </VStack>
                            </HStack>
                        </Pressable>
                    );
                })}
                </VStack>

                {/* Footer */}
                <Divider bg="$coolGray100" mb="$3" />

                <HStack justifyContent="space-between" alignItems="center">
                    <Text size="md" fontWeight="$bold">Total:</Text>
                    <Text size="lg" fontWeight="$bold">${totalAmount.toFixed(2)}</Text>
                </HStack>
                {/* Phuong thuc thah toan */}
                <Box mt="$2">
                    <Text size="xs" color="$coolGray500">
                        Payment Method: {(payment?.method)?.toUpperCase() || "N/A"}
                    </Text>
                </Box>

            </Box>
        </Pressable>
    );
};

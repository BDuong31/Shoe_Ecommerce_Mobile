import React, { useState, useEffect, useCallback } from "react";
import {
  Box, VStack, HStack, Text, Heading, Image, Button, Icon, Pressable,
  Toast, ToastTitle, useToast, Spinner,
  Menu, MenuItem, MenuItemLabel, ButtonText,
  set
} from "@gluestack-ui/themed";
import { Alert, Modal, TouchableOpacity } from "react-native";
import { Heart, Trash2, ChevronDown } from "lucide-react-native";

import { ICartItem } from "../../interfaces/cart";
import { IProductVariant } from "../../interfaces/variant";
import { IConditionalImage, IImage } from "../../interfaces/image";
import { getImages } from "../../apis/image";
import { createWishlist, deleteWishlist, getWishlistByCond } from "../../apis/wishlist";
import { deleteCartItem, updateCartItem } from "../../apis/cart";
import { useCart } from "../../context/cart-context";
import { useUserProfile } from "../../context/user-context";

type CartItemProps = {
  type: 'cart' | 'checkout';
  item: ICartItem;
  variant: IProductVariant;
  variantList?: IProductVariant[];
};

const CartItem = ({ type, item, variant, variantList }: CartItemProps) => {
  const { userProfile } = useUserProfile();
  const { refeshCartItem, refeshCart } = useCart();
  const toast = useToast();

  const [images, setImages] = useState<IImage[]>([]);
  const [imageDefault, setImageDefault] = useState<IImage>();
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [favoriteId, setFavoriteId] = useState<string>('');

  const [selectedSize, setSelectedSize] = useState<number | undefined>(variant?.size);
  const [selectedQty, setSelectedQty] = useState<number>(item?.quantity ?? 0);

  const [sizes, setSizes] = useState<number[]>([]);
  const [sizeQtyMap, setSizeQtyMap] = useState<Map<number, number>>(new Map());
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchImages = async (productId: string) => {
    try {
      const dto: IConditionalImage = { refId: productId, type: 'product', isMain: true };
      const response = await getImages(dto);
      setImages(response);
    } catch (error) {
      console.error('Error fetching images:', error);
    }
  };

  const fetchFavorite = async () => {
    try {
      const response = await getWishlistByCond(userProfile?.id || '', variant?.productId || '');
      if (response.data.length > 0) {
        setIsFavorite(true);
        setFavoriteId(response[0].id);
      } else {
        setIsFavorite(false);
      }
    } catch (error) {
      setIsFavorite(false);
    }
  };

  const handleDeleteCartItem = async () => {
    Alert.alert(
      "Delete Item",
      "Are you sure you want to remove this item from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCartItem(item?.id || '');
              await refeshCartItem();
              await refeshCart();
              toast.show({
                placement: "top",
                render: ({ id }) => <Toast nativeID={id} action="success"><ToastTitle>Đã xóa sản phẩm</ToastTitle></Toast>
              });
            } catch (error) {
              toast.show({
                placement: "top",
                render: ({ id }) => <Toast nativeID={id} action="error"><ToastTitle>Lỗi xóa sản phẩm</ToastTitle></Toast>
              });
            }
          }
        }
      ]
    );
  };

  const handleFavoriteToggle = async () => {
    if (isFavorite) {
      try {
        await deleteWishlist(favoriteId || '');
        setIsFavorite(false);
        setFavoriteId('');

      } catch (error) {
        console.error(error);
      }
    } else {
      try {
        const dto = { userId: userProfile?.id || '', productId: variant?.productId || '' };
        const response = await createWishlist(dto);
        setIsFavorite(true);
        setFavoriteId(response);
        // Toast success...
      } catch (error) {
        console.error(error);
      }
    }
  };


  useEffect(() => {
    if (variant) setSelectedSize(variant.size);
    if (item) setSelectedQty(item.quantity);

  }, [variant, item]);

  useEffect(() => {
    fetchFavorite();
    if (variant?.productId) fetchImages(variant.productId);

    if (!variantList || !variant) return;

    const currentVariants = variantList.filter(
      v => v.productId === variant.productId && v.color === variant.color
    );

    const sizeSet = new Set<number>();
    const newSizeQtyMap = new Map<number, number>();

    currentVariants.forEach((v) => {
      sizeSet.add(v.size);
      newSizeQtyMap.set(v.size, v.quantity);
    });

    setSizes(Array.from(sizeSet).sort((a, b) => a - b));
    setSizeQtyMap(newSizeQtyMap);
  }, [item, variantList, variant]);


  const handleUpdateCart = async (newSize: number, newQty: number) => {
    if (isUpdating || !variantList || !variant) return;
    if (newSize === variant.size && newQty === item.quantity) return;

    setIsUpdating(true);

    const newVariant = variantList.find(
      v => v.color === variant.color && v.size === newSize && v.productId === variant.productId
    );

    if (!newVariant) {
      toast.show({ placement: "top", render: ({id}) => <Toast nativeID={id}><ToastTitle>Hết hàng</ToastTitle></Toast> });
      setIsUpdating(false);
      return;
    }

    try {
      await updateCartItem(item.id, { variantId: newVariant.id, quantity: newQty });
      await refeshCartItem();
      await refeshCart();
    } catch (error) {
      console.error(error);
      // Rollback UI
      setSelectedSize(variant.size);
      setSelectedQty(item.quantity);
    } finally {
      setIsUpdating(false);
    }
  };

  const currentMaxStock = sizeQtyMap.get(selectedSize!) || 0;

  const QuantityControl = () => (
    <HStack alignItems="center" bg="$coolGray100" borderRadius="$full">
        <Pressable 
            p="$2" disabled={selectedQty <= 1 || isUpdating}
            onPress={() => {
                const newQty = selectedQty - 1;
                setSelectedQty(newQty);
                handleUpdateCart(selectedSize!, newQty);
            }}
        >
            <Text fontWeight="bold">-</Text>
        </Pressable>
        <Text px="$2">{selectedQty}</Text>
        <Pressable 
            p="$2" disabled={selectedQty >= currentMaxStock || isUpdating}
            onPress={() => {
                const newQty = selectedQty + 1;
                setSelectedQty(newQty);
                handleUpdateCart(selectedSize!, newQty);
            }}
        >
            <Text fontWeight="bold">+</Text>
        </Pressable>
    </HStack>
  );

  const SizeSelector = () => (
    <HStack space="xs" alignItems="center">
        <Text size="xs" color="$coolGray500">Size:</Text>
        <HStack space="xs">
            {sizes.map(s => (
                <Pressable 
                    key={s}
                    onPress={() => {
                        if (s === selectedSize) return;
                        const newMax = sizeQtyMap.get(s) || 0;
                        let newQty = 1;
                        if (s === variant.size) newQty = Math.min(item.quantity, newMax);
                        else newQty = newMax > 0 ? 1 : 0;

                        setSelectedSize(s);
                        setSelectedQty(newQty);
                        handleUpdateCart(s, newQty);
                    }}
                    bg={selectedSize === s ? "$black" : "$white"}
                    borderColor="$coolGray300" borderWidth={1}
                    px="$2" py="$1" borderRadius="$sm"
                    disabled={isUpdating}
                >
                    <Text size="xs" color={selectedSize === s ? "$white" : "$black"}>{s}</Text>
                </Pressable>
            ))}
        </HStack>
    </HStack>
  );

  return (
    <HStack 
        bg="$white" p="$3" mb="$3" borderRadius="$xl" 
        borderWidth={1} borderColor="$coolGray100" 
        space="md" alignItems="flex-start"
    >
        <Box w={100} h={100} bg="$coolGray50" borderRadius="$lg" overflow="hidden">
            <Image 
                source={{ uri: images[0]?.url || require('@/assets/images/logo.png') }} 
                alt="Product" w="100%" h="100%" resizeMode="cover" 
            />
        </Box>

        <VStack flex={1} space="xs">
            <HStack justifyContent="space-between" alignItems="flex-start">
                <Heading size="sm" numberOfLines={2} w="70%">{variant?.product?.productName}</Heading>
                {type === 'cart' && (
                    <Pressable onPress={handleDeleteCartItem} p="$1">
                        <Icon as={Trash2} size="sm" color="$red500" />
                    </Pressable>
                )}
            </HStack>

            <Box
                w={32} h={32}
                borderRadius="$lg"
                borderWidth={2}
                borderColor="$black"
                p="$0.5"
            >
                <Box
                    w="100%" h="100%"
                    borderRadius="$sm"
                    bg={variant?.color || "$coolGray200"}
                />
            </Box>            
            <Text fontWeight="bold" color="$blue600">${variant?.product?.price}</Text>

            {type === 'cart' ? (
                <VStack space="sm" mt="$1">
                    <SizeSelector />
                    <HStack justifyContent="space-between" alignItems="center">
                        <QuantityControl />
                        {/* Nút tim */}
                        <Pressable onPress={handleFavoriteToggle}>
                            <Icon 
                                as={Heart} size="md" 
                                color={isFavorite ? "$red500" : "$coolGray400"} 
                                fill={isFavorite ? "$red500" : "none"}
                            />
                        </Pressable>
                    </HStack>
                </VStack>
            ) : (
                <HStack space="md" mt="$1">
                    <Text size="sm" color="$coolGray600">Size: {variant?.size}</Text>
                    <Text size="sm" color="$coolGray600">Qty: {item?.quantity}</Text>
                </HStack>
            )}
        </VStack>

        {isUpdating && (
            <Center position="absolute" w="100%" h="100%" bg="rgba(255,255,255,0.6)">
                <Spinner color="$black" />
            </Center>
        )}
    </HStack>
  );
};

export default CartItem;
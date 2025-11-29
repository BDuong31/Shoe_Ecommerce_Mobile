import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  Box, VStack, HStack, Text, Heading, Image, Button, ButtonText,
  Icon, ScrollView, Center, Spinner, Pressable, Toast, ToastTitle,
  useToast, Avatar, AvatarFallbackText,
  get
} from "@gluestack-ui/themed";
import { Dimensions, FlatList, StatusBar, TouchableOpacity, Modal, TextInput } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Heart, ShoppingCart, ChevronLeft, Star, ArrowRight, Check,
  ChevronRight
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";

import { getProductById, getProducts } from "@/apis/product";
import { getVariants } from "@/apis/variant";
import { getRatingsByProductId, checkRatingByUserAndProduct, updateRating } from "@/apis/rating";
import { uploadImage } from "@/apis/image";

import SplashScreen from "@/components/loading";
import ReviewItem from "@/components/review/review-item";
import { useCart } from "@/context/cart-context";
import { useUserProfile } from "@/context/user-context";
import { createWishlist, deleteWishlist, getWishlistByCond } from "@/apis/wishlist";
import { IWishlistCreate } from "@/interfaces/wishlist";
import { ICartItemCreate } from "@/interfaces/cart";
import { createCartItem } from "@/apis/cart";

const { width } = Dimensions.get("window");
const IMAGE_HEIGHT = width * 0.8;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const { cart, refeshCart, refeshCartItem } = useCart();
  const { userProfile } = useUserProfile();

  const [productList, setProductList] = useState([]);
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [checkedRating, setCheckedRating] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const reviewListRef = useRef(null);
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [selectedImages, setSelectedImages] = useState([]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      setSelectedImages([...selectedImages, result.assets[0]]);
    }
  };

  const showToastMsg = (msg, type) => {
    toast.show({
      placement: "top",
      render: ({ id }) => (
        <Toast nativeID={"toast-" + id} action={type === "error" ? "error" : "success"} variant="accent">
          <ToastTitle>{msg}</ToastTitle>
        </Toast>
      ),
    });
  };

  const fetchRatings = async () => {
    try {
      const res = await getRatingsByProductId(id);
      const sliced = Array.isArray(res) ? res.slice(0, 2) : [];
      setRatings(sliced);
    } catch {
      setRatings([]);
    }
  };

  const fetchCheckedRatings = async () => {
    try {
      const res = await checkRatingByUserAndProduct(id);
      setCheckedRating(res);
    } catch {
      setCheckedRating(false);
    }
  };

  const fetcheAddCart = async (dto: ICartItemCreate) => {
    setIsLoading(true);
    try {
        const response = await createCartItem(dto);
        refeshCart();
        refeshCartItem();
    } catch (e) {
        console.error("Failed to add to cart:", e);
    } finally {
        setIsLoading(false);
    }
  }

  const handleFavoriteToggle = async (productId) => {
    if (product.isFavorited === false){
        try {
            const dto: IWishlistCreate = {
                userId: userProfile?.id || "",
                productId: productId,
            }
            const res = await createWishlist(dto);
            product.isFavorited = true
            showToastMsg("Added to favorites", "success");
        } catch (e) {
            showToastMsg("Failed to add to favorites", "error");
        } finally {
            setIsLoading(false);
        }
    } else {
        try {
            const res = await getWishlistByCond(userProfile?.id, productId );
            if (res && res.length > 0) {
                const wishlistId = res[0].id;
                const resDelete = await deleteWishlist(wishlistId);
                product.isFavorited = false
                showToastMsg("Removed from favorites", "success");
            } else {
                showToastMsg("Favorite not found", "error");
            }
        } catch (e) {
            showToastMsg("Failed to remove from favorites", "error");
        } finally {
            setIsLoading(false);
        }
    }
  }

  const handleReviewSubmit = async () => {
    setShowReviewModal(false);
    setIsLoading(true);
    try {

      const res = await getRatingsByProductId(id);
      const existing = res?.find(r => r.userId === userProfile?.id);
      if (!existing) {
        showToastMsg("Bạn chưa có đánh giá nào để cập nhật", "error");
        return;
      }

      const ratingId = existing.id;
      const ratingUpdate = { rating: newRating, comment: newComment };
      await updateRating(ratingId, ratingUpdate);

      if (selectedImages.length > 0) {
        const uploads = selectedImages.map((img, index) => {
          const dto = {
            refId: ratingId,
            isMain: index === 0,
            type: "rating",
          };
          const file = {
            uri: img.uri,
            type: img.mimeType || "image/jpeg",
            name: img.fileName || `rating_${Date.now()}.jpg`,
          };
          return uploadImage(dto, file);
        });
        await Promise.all(uploads);
      }

      await fetchRatings();
      showToastMsg("Đã gửi đánh giá", "success");
    } catch (e) {
      showToastMsg("Không gửi được đánh giá", "error");
    } finally {
      setIsLoading(false);
      setSelectedImages([]);
      setNewComment("");
      setNewRating(5);
    }
  };

  const renderReviewModal = () => (
    <Modal visible={showReviewModal} animationType="slide" transparent>
      <Box flex={1} bg="rgba(0,0,0,0.6)" justifyContent="center" alignItems="center">
        <Box bg="$white" w="90%" p="$5" borderRadius="$lg">
          <Heading size="lg" mb="$4">Write a Review</Heading>
          <HStack space="md" mb="$4">
            {[1, 2, 3, 4, 5].map(v => (
              <Pressable key={v} onPress={() => setNewRating(v)}>
                <Icon as={Star} size="xl" color={v <= newRating ? "$amber500" : "$coolGray400"} fill={v <= newRating ? "$amber500" : "transparent"} />
              </Pressable>
            ))}
          </HStack>

          <TextInput
            value={newComment}
            onChangeText={setNewComment}
            placeholder="Write your review..."
            style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, height: 100, marginBottom: 15 }}
            multiline
          />

          <ScrollView horizontal>
            <HStack space="md">
              {selectedImages.map((img, i) => (
                <Image key={i} source={{ uri: img.uri }} alt="review-img" w={70} h={70} borderRadius="$md" />
              ))}
              <Pressable onPress={pickImage}>
                <Box w={70} h={70} borderWidth={1} borderColor="$coolGray300" borderRadius="$md" justifyContent="center" alignItems="center">
                  <Text>+</Text>
                </Box>
              </Pressable>
            </HStack>
          </ScrollView>

          <HStack justifyContent="space-between" mt="$6">
            <Pressable bg="$coolGray200" px="$4" py="$2" borderRadius="$md" onPress={() => setShowReviewModal(false)}>
              <Text>Close</Text>
            </Pressable>
            <Pressable bg="$blue600" px="$4" py="$2" borderRadius="$md" onPress={handleReviewSubmit}>
              <Text color="$white">Submit</Text>
            </Pressable>
          </HStack>
        </Box>
      </Box>
    </Modal>
  );
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveImageIndex(viewableItems[0].index);
    }
  }).current;

  const uniqueSizes = useMemo(() => [...new Set(variants.map(v => v.size))].sort((a, b) => a - b), [variants]);
  const uniqueColors = useMemo(() => [...new Set(variants.map(v => v.color))], [variants]);

  const isSizeAvailable = (size) => {
    if (!selectedColor) return variants.some(v => v.size === size && v.quantity > 0);
    return variants.some(v => v.size === size && v.color === selectedColor && v.quantity > 0);
  };

  const isColorAvailable = (color) => {
    if (!selectedSize) return variants.some(v => v.color === color && v.quantity > 0);
    return variants.some(v => v.color === color && v.size === selectedSize && v.quantity > 0);
  };

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      showToastMsg("Please select Size and Color", "error");
      return;
    }
    const selectedVariant = variants.find(v => v.size === selectedSize && v.color === selectedColor);
    if (selectedVariant.quantity < 1) {
      showToastMsg("Selected variant is out of stock", "error");
      return;
    }
    const dto: ICartItemCreate = {
        variantId: selectedVariant.id,
        cartId: cart.id,
        quantity: 1
    }
    fetcheAddCart(dto);
    showToastMsg("Added to cart", "success");
  };

  const formatCurrency = (value) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    (async () => {
      try {
        const [resProductList, resProduct, resVariant] = await Promise.all([
          getProducts(),
          getProductById(id),
          getVariants(id)
        ]);
        setProduct(resProduct);
        setVariants(resVariant);
        setProductList(resProductList.slice(0, 10));
        await fetchRatings();
        await fetchCheckedRatings();
      } catch {
      } finally {
        setIsLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (ratings.length > 0) {
      const interval = setInterval(() => {
        setActiveReviewIndex(prev => {
          const next = prev === ratings.length - 1 ? 0 : prev + 1;
          reviewListRef.current?.scrollToIndex({ index: next, animated: true });
          return next;
        });
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [ratings]);

  if (isLoading) return <Center flex={1} bg="$white"><SplashScreen /></Center>;
  if (!product) return <Center flex={1} bg="$white"><Text>Product not found</Text></Center>;

  const productImages = product.images && product.images.length > 0
    ? product.images
    : [{ url: "https://via.placeholder.com/400x400.png?text=No+Image" }];

  return (
    <Box flex={1} bg="$white">
      <StatusBar barStyle="dark-content" />
      <SafeAreaView edges={['top']} style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
        <HStack justifyContent="space-between" alignItems="center" px="$4" pt="$2">
          <TouchableOpacity onPress={() => router.back()} style={{ backgroundColor: 'rgba(255,255,255,0.9)', padding: 10, borderRadius: 30 }}>
            <Icon as={ChevronLeft} size="xl" color="$black" />
          </TouchableOpacity>
          <Pressable p="$2" borderRadius="$full" onPress={() => router.push('/(main)/cart')}>
            <Icon as={ShoppingCart} size="xl" color="$coolGray800" />
            <Box position="absolute" top={0} right={0} w={cart?.totalItem > 0 ? 20 : 10} h={cart?.totalItem > 0 ? 20 : 10} bg={cart?.totalItem > 0 ? "$red500" : "transparent"} borderRadius="$full" justifyContent="center" alignItems="center">
              {cart?.totalItem > 0 && <Text color="$white" fontWeight="bold" size="xs">{cart.totalItem}</Text>}
            </Box>
          </Pressable>
        </HStack>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Box w={width} h={IMAGE_HEIGHT} bg="$coolGray50" position="relative">
          <FlatList
            data={productImages}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => i.toString()}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
            renderItem={({ item }) => <Image source={{ uri: item.url }} alt="Product Image" w={width} h={IMAGE_HEIGHT} resizeMode="contain" />}
          />
          <HStack position="absolute" bottom={20} left={0} right={0} justifyContent="center" space="xs">
            {productImages.map((_, i) => <Box key={i} w={activeImageIndex === i ? 24 : 8} h={8} borderRadius="$full" bg={activeImageIndex === i ? "$black" : "$coolGray300"} />)}
          </HStack>
        </Box>

        <VStack px="$5" pt="$6" space="lg">
          <Box>
            <HStack justifyContent="space-between" alignItems="center" mb="$1">
              <Text size="sm" fontWeight="bold" color="$coolGray500" textTransform="uppercase">{product.brand?.name || "Baso Store"}</Text>
              <HStack alignItems="center" space="xs">
                <Icon as={Star} size="xs" color="$amber500" fill="$amber500" />
                <Text fontWeight="bold" size="sm">{product.averageRating?.avgRating || 4.5} (120 reviews)</Text>
              </HStack>
            </HStack>
            <Heading size="2xl" color="$black">{product.productName}</Heading>
            <Text size="xl" fontWeight="bold" color="$red600" mt="$2">{formatCurrency(product.price)}</Text>
          </Box>

          <Box>
            <Heading size="sm" mb="$3">Color</Heading>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack space="md">
                {uniqueColors.map(c => {
                  const isSelected = selectedColor === c;
                  const isAvailable = isColorAvailable(c);
                  return (
                    <Pressable key={c} disabled={!isAvailable} onPress={() => setSelectedColor(isSelected ? null : c)} p="$1" borderRadius="$full" borderWidth={isSelected ? 2 : 1} borderColor={isSelected ? "$black" : "transparent"} opacity={!isAvailable ? 0.3 : 1}>
                      <Box w={36} h={36} borderRadius="$full" bg={c} borderWidth={1} borderColor="$coolGray200" justifyContent="center" alignItems="center">
                        {!isAvailable && <Box w="80%" h={1} bg="$coolGray400" position="absolute" style={{ transform: [{ rotate: '45deg' }] }} />}
                      </Box>
                    </Pressable>
                  )
                })}
              </HStack>
            </ScrollView>
          </Box>

          <Box>
            <Heading size="sm" mb="$3">Size</Heading>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack space="sm">
                {uniqueSizes.map(s => {
                  const isSelected = selectedSize === s;
                  const isAvailable = isSizeAvailable(s);
                  return (
                    <Pressable key={s} disabled={!isAvailable} onPress={() => setSelectedSize(isSelected ? null : s)} w={48} h={48} justifyContent="center" alignItems="center" borderRadius="$full" borderWidth={1} borderColor={!isAvailable ? "$coolGray100" : (isSelected ? "$black" : "$coolGray300")} bg={!isAvailable ? "$coolGray100" : (isSelected ? "$black" : "$white")} opacity={!isAvailable ? 0.5 : 1}>
                      <Text fontWeight={isSelected ? "bold" : "medium"} color={!isAvailable ? "$coolGray300" : (isSelected ? "$white" : "$coolGray800")} textDecorationLine={!isAvailable ? 'line-through' : 'none'}>
                        {s}
                      </Text>
                    </Pressable>
                  )
                })}
              </HStack>
            </ScrollView>
          </Box>

          <HStack space="md">
            <Button flex={1} variant="outline" borderColor="$coolGray300" onPress={handleAddToCart} bg="$black" borderRadius="$lg" size="lg">
              <ButtonText color="$white" fontWeight="bold">Add to Cart</ButtonText>
            </Button>
            <Button p="$3" variant="outline" borderColor="$coolGray300" borderRadius="$lg" size="lg" bg="$black" onPress={() => handleFavoriteToggle(product.id)}>
              <Icon as={Heart} color="$white" fill={product.isFavorited ? "$white" : ""} />
            </Button>
          </HStack>

          <Button size="xl" bg="$blue600" borderRadius="$lg" onPress={() => {}}>
            <ButtonText fontWeight="900">BUY NOW</ButtonText>
          </Button>

          <Box mt="$2">
            <Heading size="md" mb="$2">Product Description</Heading>
            <Text color="$coolGray600" lineHeight="$md">{product.description || "Chất liệu thoáng khí, đế cao su êm ái, phù hợp chạy bộ và đi chơi. Thiết kế năng động, trẻ trung."}</Text>
          </Box>

          <Box mt="$4">
            <HStack justifyContent="space-between" alignItems="center" mb="$3">
              <Heading size="md">Newest Products</Heading>
              <Icon as={ArrowRight} size="sm" color="$coolGray500" />
            </HStack>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack space="md">
                {productList.map(p => (
                  <Pressable key={p.id} w={150} onPress={() => router.push({ pathname: "/product/[id]", params: { id: p.id } })}>
                    <Box h={150} bg="$coolGray50" borderRadius="$lg" mb="$2" alignItems="center" justifyContent="center">
                      <Image source={{ uri: p.images.find(v => v.isMain)?.url }} alt={p.name} w="90%" h="90%" resizeMode="contain" />
                    </Box>
                    <Text numberOfLines={1} fontWeight="bold">{p.productName}</Text>
                    <Text size="sm" color="$red600" fontWeight="bold">{formatCurrency(p.price)}</Text>
                  </Pressable>
                ))}
              </HStack>
            </ScrollView>
          </Box>

          <Box>
            <Heading size="md" mb="$3">Review</Heading>
            <FlatList
              ref={reviewListRef}
              data={ratings}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => <Box w={width - 40} mr="$5"><ReviewItem review={item} /></Box>}
            />
            <HStack justifyContent="center" space="xl" mt="$2">
              <Pressable borderWidth={1} borderColor="$coolGray300" px="$3" py="$1" borderRadius="$md" onPress={() => { router.push(`/rating/${product.id}`)}}>
                <Text color="$black" fontWeight="bold">SEE ALL</Text>
              </Pressable>
              <Pressable bg="$blue600" borderWidth={1} borderColor="$coolGray300" px="$3" py="$1" borderRadius="$md" onPress={() => {
                if (!checkedRating) {
                    showToastMsg("You can only rate products you’ve purchased, and it looks like you may have already rated this one.", "error");
                    return;
                }
                setShowReviewModal(true)
              }}>
                <Text color="$white" fontWeight="bold">WRITE RATING</Text>
              </Pressable>
            </HStack>
          </Box>
        </VStack>
      </ScrollView>

      {renderReviewModal()}
    </Box>
  );
}

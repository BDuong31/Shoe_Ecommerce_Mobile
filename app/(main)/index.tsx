import React, { useEffect, useState } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Image, Pressable, Icon, ScrollView, 
  Avatar, AvatarFallbackText, AvatarImage,
  Button, ButtonText, useToast, Toast, ToastTitle, ToastDescription
} from "@gluestack-ui/themed";
import { RefreshControl, StatusBar, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ShoppingCart, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react-native";

import { ProductCard } from "@/components/product/ProductCard"; 
import { useUserProfile } from "@/context/user-context";
import { IProductDetails } from "@/interfaces/product";
import { getProducts } from "@/apis/product";
import { ICategory } from "@/interfaces/category";
import { getCategories } from "@/apis/category";
import SplashScreen from "@/components/loading";
import { IRatingWithUser } from "@/interfaces/rating";
import { getAllRatings } from "@/apis/rating";
import ReviewItem from "@/components/review/review-item";
import { useCart } from "@/context/cart-context";
import { createWishlist, deleteWishlist, getWishlistByCond } from "@/apis/wishlist";
import { IWishlistCreate } from "@/interfaces/wishlist";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const { cart } = useCart();
  const { userProfile } = useUserProfile();
  const toast = useToast();
  
  const [products, setProducts] = useState<IProductDetails[]>([]);
  const [popularProducts, setPopularProducts] = useState<IProductDetails[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [ratings, setRatings] = useState<IRatingWithUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const showToastMsg = (msg: string, type: "success" | "error") => {
    toast.show({
      placement: "top",
      render: ({ id }) => (
        <Toast nativeID={"toast-" + id} action={type} variant="accent">
          <VStack space="xs">
            <ToastTitle>{type === "success" ? "Success" : "Error"}</ToastTitle>
            <ToastDescription>{msg}</ToastDescription>
          </VStack>
        </Toast>
      ),
    });
  };

  const updateLocalState = (productId: string | number, targetStatus: boolean) => {
    const id = Number(productId);

    const applyUpdate = (prev: IProductDetails[]) => {
      const updated = prev.map(item =>
        item.id === id ? { ...item, isFavorited: targetStatus } : item
      );
      return updated;
    };

    setPopularProducts(applyUpdate);
    setProducts(applyUpdate);
  };

  const handleToogleFavorite = async (currentStatus: boolean, productId: string) => {
    const newStatus = !currentStatus;
    updateLocalState(productId, newStatus);

    try {
      if (currentStatus === true) {
        const resWishList = await getWishlistByCond(userProfile?.id, productId);
        if (resWishList && resWishList.length > 0) {
          await deleteWishlist(resWishList[0].id);
          onRefresh();
          showToastMsg("Removed from favorites", "success");
        }
      } else {
        const dto: IWishlistCreate = {
          userId: String(userProfile?.id),
          productId
        };
        await createWishlist(dto);
        onRefresh();
        showToastMsg("Added to favorites", "success");
      }
    } catch (error) {
      updateLocalState(productId, currentStatus);
      showToastMsg("Failed to update favorite", "error");
    }
  };

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes, ratingsRes] = await Promise.all([
        getProducts(),
        getCategories(),
        getAllRatings()
      ]);

      setProducts(productsRes);
      setPopularProducts(productsRes);
      setCategories(categoriesRes);
      setRatings(ratingsRes);

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (isLoading) return <SplashScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <Box px="$4" py="$2" bg="$white" zIndex={1}>
        <HStack justifyContent="space-between" alignItems="center">
          <HStack space="md" alignItems="center">
            <Pressable onPress={() => router.push('/user' as any)}>
              <Avatar bgColor="$coolGray200" size="md" borderRadius="$full">
                {userProfile?.avatar ? (
                  <AvatarImage source={{ uri: userProfile.avatar }} alt="User Avatar" />
                ) : (
                  <AvatarImage source={require('@/assets/images/default-avatar.jpg')} alt="User Avatar" />
                )}
              </Avatar>
            </Pressable>
            <VStack>
              <Text size="xs" color="$coolGray500">Welcome Back!</Text>
              <Heading size="sm" numberOfLines={1} w={150}>{userProfile?.fullName || "Client"}</Heading>
            </VStack>
          </HStack>

          <HStack space="md">
            <Pressable p="$2" borderRadius="$full" onPress={() => router.push('/(main)/cart' as any)}>
              <Icon as={ShoppingCart} size="xl" color="$coolGray800" />
              <Box
                position="absolute"
                top={0}
                right={0}
                w={cart?.totalItem > 0 ? 20 : 10}
                h={cart?.totalItem > 0 ? 20 : 10}
                bg={ cart?.totalItem > 0 ? "$red500" : "transparent" }
                borderRadius="$full"
                justifyContent="center"
                alignItems="center"
              >
                {cart?.totalItem > 0 && (
                  <Text color="$white" fontWeight="bold" size="xs">{cart.totalItem}</Text>
                )}
              </Box>
            </Pressable>
          </HStack>
        </HStack>
      </Box>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <VStack space="3xl" px="$4" pt="$2">
          <VStack space="xl">
            <Box w="100%" h={80} borderRadius="$2xl" overflow="hidden" bg="$coolGray50">
              <Image source={require("@/assets/images/slogan.png")} alt="Slogan" w="100%" h="100%" resizeMode="contain" />
            </Box>

            <Box w="100%" h={220} borderRadius="$3xl" overflow="hidden" position="relative">
              <Image source={require("@/assets/images/shoes.jpg")} alt="Banner" w="100%" h="100%" resizeMode="cover" />
              <Box position="absolute" top={0} bottom={0} left={0} right={0} bg="$black" opacity={0.3} />
              <Box position="absolute" bottom={20} left={20} pr="$10">
                <Heading size="2xl" color="$white" fontWeight="900">SUMMER SALE</Heading>
                <Text color="$coolGray100" fontWeight="bold" size="lg" mb="$2">Up to 50% Off</Text>
                <Pressable bg="$white" px="$6" py="$2" borderRadius="$full" alignSelf="flex-start">
                  <Text fontWeight="bold" color="$black" size="sm">BUY NOW</Text>
                </Pressable>
              </Box>
            </Box>

            <Box>
              <Heading size="lg" fontWeight="bold" mb="$4">Popular Products</Heading>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <HStack space="md">
                  {popularProducts.map((item) => (
                    <Box key={item.id} w={width * 0.48}>
                      <ProductCard 
                        item={item} 
                        onPress={() => router.push({ pathname: "/product/[id]", params: { id: String(item.id)} })}
                        onToggleFavorite={(isFav, id) => handleToogleFavorite(isFav, String(id))}
                      />
                    </Box>
                  ))}
                </HStack>
              </ScrollView>
            </Box>
          </VStack>

          <Box>
            <HStack justifyContent="space-between" alignItems="center" mb="$4">
              <Heading size="2xl" fontWeight="bold">Categories</Heading>
              <HStack gap="$3">
                <Pressable 
                  onPress={() => { if (pageIndex > 0) setPageIndex(pageIndex - 1); }}
                  bg={pageIndex === 0 ? "$coolGray100" : "$black"} 
                  p="$2" borderRadius="$full"
                  disabled={pageIndex === 0}
                >
                  <Icon as={ChevronLeft} size="sm" color={pageIndex === 0 ? "$coolGray400" : "$white"} />
                </Pressable>

                <Pressable 
                  onPress={() => { if ((pageIndex + 1) * 2 < categories.length) setPageIndex(pageIndex + 1); }}
                  bg={(pageIndex + 1) * 2 >= categories.length ? "$coolGray100" : "$black"}
                  p="$2" borderRadius="$full"
                  disabled={(pageIndex + 1) * 2 >= categories.length}
                >
                  <Icon as={ChevronRight} size="sm" color={(pageIndex + 1) * 2 >= categories.length ? "$coolGray400" : "$white"} />
                </Pressable>
              </HStack>
            </HStack>

            <HStack space="md" justifyContent="flex-start">
              {categories.slice(pageIndex * 2, pageIndex * 2 + 2).map((cat) => (
                <Pressable key={cat.id} style={{ width: "48%" }} onPress={() => setSelectedCategory(cat.id)}>
                  <Box borderRadius="$2xl" overflow="hidden" bg="$white" borderWidth={1} borderColor="$coolGray100" h={240}>
                    <Box flex={1} bg="$coolGray50" justifyContent="center" alignItems="center" p="$2">
                      <Image source={require("@/assets/images/shoes.jpg")} alt={cat.name} w="90%" h="90%" resizeMode="contain" />
                    </Box>
                    <VStack p="$3" justifyContent="space-between" h={90}>
                      <Heading size="md" fontWeight="bold" numberOfLines={1}>{cat.name}</Heading>
                      <HStack justifyContent="space-between" alignItems="center" mt="$1">
                        <Text size="xs" color="$coolGray500">Explore</Text>
                        <Box bg="$black" p="$2" borderRadius="$lg"><Icon as={ArrowUpRight} color="$white" size="xs" /></Box>
                      </HStack>
                    </VStack>
                  </Box>
                </Pressable>
              ))}
            </HStack>
          </Box>

          <Box px="$4" mb="$6">
            <HStack justifyContent="space-between" alignItems="center" mb="$4">
              <Heading size="xl" fontWeight="bold" color="$black">Reviews</Heading>
              <Button size="sm" bg="$blue600" borderRadius="$lg">
                <ButtonText fontWeight="bold" fontSize="$xs">SEE ALL</ButtonText>
              </Button>
            </HStack>
            <Box bg="$white" borderRadius="$2xl" shadowColor="$black" shadowOffset={{ width: 0, height: 2 }} shadowOpacity={0.1} shadowRadius={4} elevation={2}>
              {ratings.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </Box>
          </Box>

        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}

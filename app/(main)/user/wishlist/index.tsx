import React, { useState, useMemo, useEffect } from "react";
import { Alert, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Box,
  Text,
  VStack,
  HStack,
  Heading,
  Icon,
  Image,
  Button,
  ButtonText,
  Center,
  Spinner,
  Pressable,
  Card
} from '@gluestack-ui/themed';
import { 
  ChevronLeft, 
  ChevronRight,
  ShoppingBag,
  Image as ImageIcon
} from 'lucide-react-native';
import { router } from "expo-router";

// Import API
import { getImages } from '@/apis/image';
import { getProductById } from '@/apis/product';
import { getWishlists } from '@/apis/wishlist';

// Import Context
import { useUserProfile } from '@/context/user-context';

// Import Interfaces
import { IConditionalImage, IImage } from '@/interfaces/image';
import { IProductDetails } from '@/interfaces/product';
import { IWishlist, IWishlistCond } from '@/interfaces/wishlist';

// Loading Component
import SplashScreen from '@/components/loading';

const ITEMS_PER_PAGE = 12;
const SCREEN_WIDTH = Dimensions.get('window').width;

export default function WishlistView() {
    const { userProfile } = useUserProfile();
    const [wishlist, setWishlist] = useState<IWishlist[]>();
    const [products, setProducts] = useState<IProductDetails[]>([]);
    const [images, setImages] = useState<Record<string, IImage[]>>({});
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    
    // --- API Fetching Logic (Preserved) ---

    const fetchWishlist = async () => {
        setLoading(true);
        try {
            const dto: IWishlistCond = {
                userId: userProfile?.id || ''
            }
            const response = await getWishlists(dto)
            setWishlist(response);
            
            // If wishlist is empty, stop loading
            if (!response || response.length === 0) {
                setLoading(false);
            }
        } catch (error) {
            console.error('Failed to fetch wishlist:', error);
            setLoading(false);
        }
    }

    const fetchProducts = async (productIds: string) => {
        // Note: Logic kept same as web, but usually individual fetches inside a loop 
        // cause waterfall loading. 
        try {
            const response = await getProductById(productIds);
            setProducts(prevProducts => {
                const prev = prevProducts || [];
                const data = response;
                // Avoid duplicates if strict mode runs effect twice
                const exists = prev.find(p => p.id === (Array.isArray(data) ? data[0].id : data.id));
                if (exists) return prev;

                if (Array.isArray(data)) {
                    return [...prev, ...data] as IProductDetails[];
                }
                return [...prev, data as IProductDetails];
            });
        } catch (error) {
            console.error('Failed to fetch products:', error);
        }
    }

    const fetchImage = async (productId: string) => {
        try {
            const dto: IConditionalImage = {
                refId: productId,
                type: 'product',
                isMain: true,
            }
            const response = await getImages(dto);
            setImages(prevImages => ({ ...prevImages, [productId]: response }));
        } catch (error) {
            console.error('Failed to fetch images:', error);
        }
    }

    // --- Effects ---

    useEffect(() => {
        if (userProfile) {
            fetchWishlist();
        }
    }, [userProfile]);

    useEffect(() => {
        if (wishlist && wishlist.length > 0) {
            // Reset products to avoid accumulation on re-renders
            setProducts([]); 
            const fetchAllProducts = async () => {
                await Promise.all(wishlist.map(item => fetchProducts(item.productId)));
                setLoading(false);
            };
            fetchAllProducts();
        } else if (wishlist && wishlist.length === 0) {
            setProducts([]);
        }
    }, [wishlist]);

    useEffect(() => {
        if (products.length > 0) {
            products.forEach(product => {
                if (!images[product.id]) {
                    fetchImage(product.id);
                }
            });
        }
    }, [products]);

    // --- Pagination Logic ---

    const filteredResults = useMemo(() => {
        return products;
    }, [products]);

    const totalPages = useMemo(() => {
        return Math.ceil(filteredResults.length / ITEMS_PER_PAGE);
    }, [filteredResults.length]);

    const currentProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredResults.slice(startIndex, endIndex);
    }, [filteredResults, currentPage]);

    const goToPrevPage = () => {
        setCurrentPage(prev => Math.max(1, prev - 1));
    };

    const goToNextPage = () => {
        setCurrentPage(prev => Math.min(totalPages, prev + 1));
    };

    // --- Render Item ---

    const renderProductItem = ({ item }: { item: IProductDetails }) => {
        const productImages = images[item.id];
        const mainImage = productImages && productImages.length > 0 ? productImages.find(img => img.isMain)?.url : null;
        
        return (
            <Pressable 
                onPress={() => {
                    console.log("Navigate to", item.name);
                }}
                style={{ width: (SCREEN_WIDTH / 2) - 24, margin: 8 }}
            >
                <Box 
                    bg="$white" 
                    borderRadius="$xl" 
                    overflow="hidden" 
                    shadowColor="$black" 
                    shadowOpacity={0.1} 
                    shadowRadius={4} 
                    elevation={2}
                    borderWidth={1}
                    borderColor="$coolGray100"
                >
                    {/* Image Area */}
                    <Box aspectRatio={1} bg="$coolGray50" alignItems="center" justifyContent="center">
                        {mainImage ? (
                            <Image 
                                source={{ uri: mainImage }} 
                                alt={item.name} 
                                w="100%" 
                                h="100%" 
                                resizeMode="cover" 
                            />
                        ) : (
                            <Icon as={ImageIcon} size="xl" color="$coolGray300" />
                        )}
                    </Box>

                    {/* Info Area */}
                    <VStack p="$3" space="xs">
                        <Text 
                            fontWeight="$bold" 
                            fontSize="$sm" 
                            color="$coolGray900" 
                            numberOfLines={2}
                            h={40} // Fixed height for alignment
                        >
                            {item.productName}
                        </Text>
                        <Text 
                            fontSize="$md" 
                            color="$black" 
                            fontWeight="$bold"
                        >
                            ${item.price}
                        </Text>
                    </VStack>
                </Box>
            </Pressable>
        );
    };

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
                        My Wishlist
                    </Heading>
                </HStack>

                {currentProducts.length > 0 ? (
                    <FlatList
                        data={currentProducts}
                        renderItem={renderProductItem}
                        keyExtractor={(item) => item.id}
                        numColumns={2}
                        contentContainerStyle={{ padding: 8, paddingBottom: 100 }}
                        columnWrapperStyle={{ justifyContent: 'space-between' }}
                        ListFooterComponent={() => (
                            totalPages > 1 ? (
                                <HStack justifyContent="center" alignItems="center" space="xl" py="$6">
                                    <Button 
                                        variant="outline" 
                                        onPress={goToPrevPage} 
                                        isDisabled={currentPage === 1}
                                        borderColor="$coolGray300"
                                        size="sm"
                                    >
                                        <Icon as={ChevronLeft} color={currentPage === 1 ? "$coolGray300" : "$black"} />
                                        <ButtonText color={currentPage === 1 ? "$coolGray300" : "$black"}>Prev</ButtonText>
                                    </Button>

                                    <Text fontWeight="$bold" color="$black">
                                        Page {currentPage} of {totalPages}
                                    </Text>

                                    <Button 
                                        variant="outline" 
                                        onPress={goToNextPage} 
                                        isDisabled={currentPage === totalPages}
                                        borderColor="$coolGray300"
                                        size="sm"
                                    >
                                        <ButtonText color={currentPage === totalPages ? "$coolGray300" : "$black"}>Next</ButtonText>
                                        <Icon as={ChevronRight} color={currentPage === totalPages ? "$coolGray300" : "$black"} />
                                    </Button>
                                </HStack>
                            ) : null
                        )}
                    />
                ) : (
                    <Center flex={1}>
                        <Icon as={ShoppingBag} size="4xl" color="$coolGray300" mb="$4"/>
                        <Text color="$coolGray500" fontSize="$lg">Your wishlist is empty</Text>
                        <Button mt="$4" variant="link" onPress={() => router.back()}>
                            <ButtonText>Continue Shopping</ButtonText>
                        </Button>
                    </Center>
                )}
            </Box>
        </SafeAreaView>
    );
}
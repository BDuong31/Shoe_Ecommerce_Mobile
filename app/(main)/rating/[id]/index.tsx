import React, { useState, useEffect, useMemo, useRef } from "react";
import { Alert, TouchableOpacity, FlatList, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Box,
  Text,
  VStack,
  HStack,
  Heading,
  Icon,
  Button,
  ButtonText,
  ButtonSpinner,
  Progress,
  ProgressFilledTrack,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  Textarea,
  TextareaInput,
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  CloseIcon,
  Select,
  SelectTrigger,
  SelectInput,
  SelectIcon,
  SelectPortal,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicatorWrapper,
  SelectDragIndicator,
  SelectItem,
  ScrollView,
  Divider,
  Center,
  Image as GluestackImage,
  Pressable,
} from '@gluestack-ui/themed';
import { 
  ChevronLeft, 
  ChevronDown,
  Star,
  User,
  ThumbsUp,
  Camera
} from 'lucide-react-native';
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from 'expo-image-picker';

// Import API
import { checkRatingByUserAndProduct, getRatingsByProductId, updateRating } from "@/apis/rating";
import { getProductById } from "@/apis/product";
import { uploadImage } from "@/apis/image";

// Import Context
import { useUserProfile } from "@/context/user-context";

// Import Interfaces
import { IRatingUpdate, IRatingWithUser } from "@/interfaces/rating";
import { IProductDetails } from "@/interfaces/product";
import { IImageCreate } from "@/interfaces/image";

// Loading Component
import SplashScreen from '@/components/loading';

// --- Types & Constants ---

type RatingDistribution = {
    star: number;
    percentage: number;
}[];

const RatingDefault: RatingDistribution = [
    { star: 5, percentage: 0 },
    { star: 4, percentage: 0 },
    { star: 3, percentage: 0 },
    { star: 2, percentage: 0 },
    { star: 1, percentage: 0 },
];

const ITEMS_PER_PAGE = 5;

// --- Helper Components ---

// 1. Single Review Item
const ReviewItem = ({ rating }: { rating: IRatingWithUser }) => {
    return (
        <Box bg="$white" p="$4" borderRadius="$lg" mb="$3" borderWidth={1} borderColor="$coolGray100">
            <HStack space="md" alignItems="flex-start">
                <Avatar size="sm" bgColor="$coolGray200">
                    <AvatarImage source={{ uri: rating.user?.avatar || undefined }} alt="user avatar" />
                </Avatar>
                <VStack flex={1} space="xs">
                    <HStack justifyContent="space-between" alignItems="center">
                        <Text fontWeight="$bold" size="sm">{rating.user?.fullName || 'Anonymous'}</Text>
                        <Text size="xs" color="$coolGray400">
                            {new Date(rating.createdAt).toLocaleDateString()}
                        </Text>
                    </HStack>
                    
                    <HStack space="xs" mb="$1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Icon 
                                key={star} 
                                as={Star} 
                                size="xs" 
                                color={star <= rating.rating ? "$amber400" : "$coolGray200"} 
                                fill={star <= rating.rating ? "#FBBF24" : "transparent"} // Amber-400
                            />
                        ))}
                    </HStack>

                    <Text size="sm" color="$coolGray700" mb="$2">{rating.comment}</Text>

                    {/* Review Images */}
                    {rating.images && rating.images.length > 0 && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <HStack space="sm">
                                {rating.images.map((img, index) => (
                                    <GluestackImage 
                                        key={index}
                                        source={{ uri: img.url }} 
                                        alt="Review Image"
                                        w={80} 
                                        h={80} 
                                        borderRadius="$md"
                                        bg="$coolGray100"
                                    />
                                ))}
                            </HStack>
                        </ScrollView>
                    )}
                </VStack>
            </HStack>
        </Box>
    );
};

// 2. Rating Bar Row
const RatingBarRow = ({ star, percentage }: { star: number, percentage: number }) => (
    <HStack alignItems="center" space="sm" mb="$1">
        <HStack alignItems="center" space="xs" w={30}>
            <Text size="xs" fontWeight="$bold">{star}</Text>
            <Icon as={Star} size="2xs" color="$amber400" fill="#FBBF24"/>
        </HStack>
        <Box flex={1}>
            <Progress value={percentage} w="100%" h="$2" bg="$coolGray100" borderRadius="$full">
                <ProgressFilledTrack bg="$amber400" />
            </Progress>
        </Box>
        <Text size="xs" color="$coolGray500" w={35} textAlign="right">{Math.round(percentage)}%</Text>
    </HStack>
);

export default function RatingView() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { userProfile } = useUserProfile();
    
    // Data State
    const [product, setProduct] = useState<IProductDetails | null>(null);
    const [ratingsList, setRatingsList] = useState<IRatingWithUser[]>([]);
    const [originalRatingsList, setOriginalRatingsList] = useState<IRatingWithUser[]>([]);
    const [ratingDistribution, setRatingDistribution] = useState<RatingDistribution>(RatingDefault);
    const [checkedRating, setCheckedRating] = useState<boolean | null>(null);
    
    // UI State
    const [activeFilter, setActiveFilter] = useState<number | 'ALL'>('ALL');
    const [sortOption, setSortOption] = useState('Newest');
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewImages, setReviewImages] = useState<any[]>([]); // To store picker results
    const [submitting, setSubmitting] = useState(false);

    // --- Fetching ---

    const fetchData = async () => {
        if (!id) return;
        setLoading(true);
        try {
            // 1. Get Product
            const prodRes = await getProductById(id);
            setProduct(prodRes);

            // 2. Get Ratings
            const ratingRes = await getRatingsByProductId(id);
            setOriginalRatingsList(ratingRes);
            setRatingsList(ratingRes);

            // 3. Check if user rated
            if (userProfile) {
                const checkRes = await checkRatingByUserAndProduct(id);
                setCheckedRating(checkRes);
            }

        } catch (error) {
            console.error("Error fetching rating data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id, userProfile]);

    // Calculate Distribution
    useEffect(() => {
        if (originalRatingsList.length > 0) {
            const dist = [5, 4, 3, 2, 1].map(star => {
                const count = originalRatingsList.filter(r => r.rating === star).length;
                return {
                    star,
                    percentage: (count / originalRatingsList.length) * 100
                };
            });
            setRatingDistribution(dist);
        }
    }, [originalRatingsList]);

    // --- Filtering ---

    const handleFilterChange = (filter: number | 'ALL') => {
        setActiveFilter(filter);
        setCurrentPage(1); // Reset page on filter
        
        let filtered = [...originalRatingsList];
        if (filter !== 'ALL') {
            filtered = filtered.filter(r => r.rating === filter);
        }
        
        // Apply Sort (Simple Newest implementation)
        if (sortOption === 'Newest') {
            filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
        // Add other sorts if needed (Star Asc/Desc)

        setRatingsList(filtered);
    };

    // --- Pagination Logic ---
    const totalPages = Math.ceil(ratingsList.length / ITEMS_PER_PAGE);
    const currentRatings = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return ratingsList.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [currentPage, ratingsList]);

    // --- Submission Logic ---

    const handleOpenModal = () => {
        if (checkedRating) {
            setIsModalOpen(true);
        } else {
            Alert.alert("Notice", "You can only rate products you’ve purchased, and it looks like you may have already rated this one or haven't bought it.");
        }
    };

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
            allowsMultipleSelection: true,
            selectionLimit: 5
        });

        if (!result.canceled) {
            // Append new images
            setReviewImages(prev => [...prev, ...result.assets]);
        }
    };

    const handleSubmitReview = async () => {
        if (!userProfile) return;
        setSubmitting(true);
        try {
            // 1. Find existing rating ID (Since logic implies updating/checking existing)
            // Logic adapted from your web code: existingRating MUST exist to update
            const existingRating = originalRatingsList.find(r => r.userId === userProfile.id);
            
            if (!existingRating) {
                Alert.alert("Error", "No existing rating found to update.");
                setSubmitting(false);
                return;
            }

            // 2. Update Text/Star
            const updateDto: IRatingUpdate = {
                rating: reviewRating,
                comment: reviewComment,
            };
            await updateRating(existingRating.id, updateDto);

            // 3. Upload Images
            if (reviewImages.length > 0) {
                const uploadPromises = reviewImages.map((img, index) => {
                    const file = {
                        uri: img.uri,
                        name: img.fileName || `review-${index}.jpg`,
                        type: img.mimeType || 'image/jpeg'
                    };
                    
                    const imageDto: IImageCreate = {
                        isMain: index === 0, // First image is cover
                        refId: existingRating.id,
                        type: 'rating'
                    };
                    return uploadImage(imageDto, file);
                });
                await Promise.all(uploadPromises);
            }

            Alert.alert("Success", "Rating submitted successfully!");
            setIsModalOpen(false);
            setReviewComment('');
            setReviewImages([]);
            
            // Refresh
            fetchData();

        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to submit review");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading && !product) {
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
                    <Heading ml="$4" fontSize="$lg" color="$coolGray900" flex={1} numberOfLines={1}>
                        Reviews: {product?.productName}
                    </Heading>
                </HStack>

                <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                    
                    {/* Summary Section */}
                    <Box bg="$white" p="$4" mb="$3">
                        <HStack alignItems="center" space="xl">
                            <VStack alignItems="center" justifyContent="center" w="35%">
                                <HStack alignItems="flex-end">
                                    <Text fontSize="$xl" fontWeight="$extrabold" color="$coolGray900">
                                        {product?.averageRating?.avgRating || 0}
                                    </Text>
                                    <Text fontSize="$xl" color="$coolGray500">/5</Text>
                                </HStack>
                                <HStack mb="$2">
                                    {[1,2,3,4,5].map(i => (
                                        <Icon 
                                            key={i} 
                                            as={Star} 
                                            size="xs" 
                                            color={(product?.averageRating?.avgRating || 0) >= i ? "$amber400" : "$coolGray200"}
                                            fill={(product?.averageRating?.avgRating || 0) >= i ? "#FBBF24" : "transparent"}
                                        />
                                    ))}
                                </HStack>
                                <Text size="xs" color="$coolGray500">{product?.averageRating?.totalRating || 0} Ratings</Text>
                            </VStack>

                            {/* Right: Bars */}
                            <VStack flex={1}>
                                {ratingDistribution.map((data) => (
                                    <RatingBarRow key={data.star} star={data.star} percentage={data.percentage} />
                                ))}
                            </VStack>
                        </HStack>
                        
                        <Divider my="$4"/>
                        
                        <Button 
                            onPress={handleOpenModal} 
                            bg="$black" 
                            $active-bg="$coolGray800"
                        >
                            <ButtonText>WRITE RATING</ButtonText>
                        </Button>
                    </Box>

                    {/* Filters & Sort */}
                    <Box bg="$white" pt="$4" pb="$2" mb="$3">
                        {/* Horizontal Filter Scroll */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
                            <HStack space="sm">
                                <Button 
                                    size="sm" 
                                    variant={activeFilter === 'ALL' ? 'solid' : 'outline'}
                                    action={activeFilter === 'ALL' ? 'primary' : 'secondary'}
                                    borderColor={activeFilter === 'ALL' ? '$black' : '$coolGray300'}
                                    bg={activeFilter === 'ALL' ? '$black' : '$transparent'}
                                    onPress={() => handleFilterChange('ALL')}
                                >
                                    <ButtonText color={activeFilter === 'ALL' ? '$white' : '$coolGray600'}>All</ButtonText>
                                </Button>
                                {[5, 4, 3, 2, 1].map((rating) => (
                                    <Button 
                                        key={rating}
                                        size="sm" 
                                        variant={activeFilter === rating ? 'solid' : 'outline'}
                                        borderColor={activeFilter === rating ? '$amber400' : '$coolGray300'}
                                        bg={activeFilter === rating ? '$amber50' : '$transparent'}
                                        onPress={() => handleFilterChange(rating)}
                                    >
                                        <Icon as={Star} size="2xs" color="$amber400" fill="#FBBF24" mr="$1"/>
                                        <ButtonText color="$coolGray900">{rating}</ButtonText>
                                    </Button>
                                ))}
                            </HStack>
                        </ScrollView>
                    </Box>

                    {/* Review List */}
                    <Box px="$4">
                        {currentRatings.length > 0 ? (
                            currentRatings.map((rating) => (
                                <ReviewItem key={rating.id} rating={rating} />
                            ))
                        ) : (
                            <Center py="$10">
                                <Text color="$coolGray500">No reviews found.</Text>
                            </Center>
                        )}
                    </Box>
                    
                    {/* Pagination */}
                    {totalPages > 1 && (
                        <HStack justifyContent="center" alignItems="center" space="xl" py="$6">
                            <Button 
                                variant="outline" 
                                onPress={() => setCurrentPage(p => Math.max(1, p - 1))} 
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

                            {/* Simple Next Button instead of right arrow to reuse icon */}
                            <Button 
                                variant="outline" 
                                onPress={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
                                isDisabled={currentPage === totalPages}
                                borderColor="$coolGray300"
                                size="sm"
                            >
                                <ButtonText color={currentPage === totalPages ? "$coolGray300" : "$black"}>Next</ButtonText>
                            </Button>
                        </HStack>
                    )}

                </ScrollView>

                {/* --- Write Review Modal --- */}
                <Modal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                >
                    <ModalBackdrop />
                    <ModalContent>
                        <ModalHeader>
                            <Heading size="lg">Write Review</Heading>
                            <ModalCloseButton>
                                <Icon as={CloseIcon} />
                            </ModalCloseButton>
                        </ModalHeader>
                        <ModalBody>
                            <VStack space="md">
                                <Center py="$2">
                                    <Text size="sm" color="$coolGray500" mb="$2">Tap to Rate</Text>
                                    <HStack space="md">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Pressable key={star} onPress={() => setReviewRating(star)}>
                                                <Icon 
                                                    as={Star} 
                                                    size="xl" 
                                                    color={star <= reviewRating ? "$amber400" : "$coolGray200"}
                                                    fill={star <= reviewRating ? "#FBBF24" : "transparent"}
                                                />
                                            </Pressable>
                                        ))}
                                    </HStack>
                                </Center>

                                <Textarea>
                                    <TextareaInput 
                                        placeholder="Share your thoughts about this product..." 
                                        value={reviewComment}
                                        onChangeText={setReviewComment}
                                    />
                                </Textarea>

                                {/* Image Picker Area */}
                                <VStack>
                                    <Button variant="outline" size="sm" onPress={handlePickImage} borderColor="$coolGray300" borderStyle="dashed">
                                        <Icon as={Camera} mr="$2" color="$coolGray500"/>
                                        <ButtonText color="$coolGray500">Add Photos</ButtonText>
                                    </Button>
                                    
                                    {reviewImages.length > 0 && (
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                                            <HStack space="sm">
                                                {reviewImages.map((img, i) => (
                                                    <Box key={i} w={60} h={60} borderRadius="$sm" overflow="hidden">
                                                        <GluestackImage source={{ uri: img.uri }} w="100%" h="100%" alt="upload" />
                                                    </Box>
                                                ))}
                                            </HStack>
                                        </ScrollView>
                                    )}
                                </VStack>
                            </VStack>
                        </ModalBody>
                        <ModalFooter>
                            <Button
                                variant="outline"
                                size="sm"
                                action="secondary"
                                mr="$3"
                                onPress={() => setIsModalOpen(false)}
                            >
                                <ButtonText>Cancel</ButtonText>
                            </Button>
                            <Button
                                size="sm"
                                action="primary"
                                onPress={handleSubmitReview}
                                bg="$black"
                                isDisabled={submitting}
                            >
                                {submitting && <ButtonSpinner mr="$2" color="$white"/>}
                                <ButtonText>Submit</ButtonText>
                            </Button>
                        </ModalFooter>
                    </ModalContent>
                </Modal>

            </Box>
        </SafeAreaView>
    );
}
import React from 'react';
import { 
  Box, VStack, HStack, Heading, Text, Image, Icon, Avatar, AvatarImage, AvatarFallbackText 
} from '@gluestack-ui/themed';
import { Star } from 'lucide-react-native';
import { IRatingWithUser } from '@/interfaces/rating';
type ReviewItemProps = {
    review: IRatingWithUser;
};

const ReviewTotal: Record<number, string> = {
    1: 'Product is terrible',
    2: 'Product is bad',
    3: 'Product is average',
    4: 'Product is good',
    5: 'Product is excellent',
};

const ReviewItem = ({ review }: ReviewItemProps) => {
    const imageDefault = review?.images?.find(img => img.isMain) || review?.images?.[0];
    
    const title = ReviewTotal[review.rating] || 'Product Review';

    return (
        <Box 
            bg="$white" 
            borderRadius="$2xl" 
            overflow="hidden"
            borderWidth={1}
            borderColor="$coolGray200"
        >
            <HStack p="$4" justifyContent="space-between" alignItems="flex-start">
                
                <VStack flex={1} mr="$4" gap="$1">
                    <Heading size="md" fontWeight="bold">{title}</Heading>
                    
                    <Text size="sm" color="$coolGray500" numberOfLines={2}>
                        {review.comment}
                    </Text>

                    <HStack alignItems="center" gap="$1" mt="$1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Icon 
                                key={star}
                                as={Star}
                                size="xs"
                                color={star <= review.rating ? "$amber400" : "$coolGray300"}
                                fill={star <= review.rating ? "#FBBF24" : "transparent"} 
                            />
                        ))}
                        <Text size="xs" fontWeight="bold" ml="$1" color="$black">
                            {review.rating}.0
                        </Text>
                    </HStack>
                </VStack>

                <Avatar size="md">
                    <AvatarFallbackText>{review.user?.fullName || "User"}</AvatarFallbackText>
                    <AvatarImage 
                        source={
                            review.user?.avatar 
                            ? { uri: review.user.avatar } 
                            : require("@/assets/images/default-avatar.jpg")
                        } 
                        alt="User Avatar"
                    />
                </Avatar>
            </HStack>
            {imageDefault ? (
                <Box w="100%" h={200}>
                    <Image 
                        source={{ uri: imageDefault.url }}
                        alt="Review Photo"
                        w="100%"
                        h="100%"
                        resizeMode="cover"
                    />
                </Box>
            ) : null}
        </Box>
    );
};

export default ReviewItem;
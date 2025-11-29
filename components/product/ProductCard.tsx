import React from "react";
import { TouchableOpacity, Dimensions } from "react-native";
import { 
  Box, Image, Text, VStack, HStack, Heading, Icon, StarIcon, Pressable, Center
} from "@gluestack-ui/themed";
import { Heart } from "lucide-react-native";
import { IProductDetails } from "@/interfaces/product";

// Hàm format tiền VND
const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

interface Props {
  item: IProductDetails;
  onPress: () => void;
  onToggleFavorite?: (isFavorited: boolean, id: string) => void;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // Trừ padding 2 bên (16*2) và gap giữa (16)

export const ProductCard = ({ item, onPress, onToggleFavorite }: Props) => {
  const imageUri: string = (() => {
    const first = item.images && item.images.length > 0 ? item.images[0] : null;
    if (!first) return "https://via.placeholder.com/300x300.png?text=No+Image";
    if (typeof first === "string") return first;
    // Try common fields if image is an object
    const maybe = (first as any).url || (first as any).src || (first as any).uri;
    if (typeof maybe === "string") return maybe;
    return "https://via.placeholder.com/300x300.png?text=No+Image";
  })();

  return (
    <TouchableOpacity 
      onPress={onPress} 
      activeOpacity={0.9}
      style={{ 
        width: '100%', 
      }} 
    >
      <Box
        p="$3"
        borderRadius="$xl"
        borderWidth={1}
        borderColor="$borderLight100"
        softShadow="1"
      >
        <Box 
          height={160} 
          mb="$3" 
        >
          <Image 
            source={{ uri: imageUri }} 
            alt={item.productName} 
            style={{ width: '100%', height: '100%', borderRadius: 12 }}
            resizeMode="cover"
          />
          <Pressable 
            position="absolute" top={8} right={8}
            onPress={() => onToggleFavorite && onToggleFavorite(item.isFavorited, String(item.id))}
            bg="$white" p="$1.5" borderRadius="$full" opacity={0.8}
          >
            <Icon as={Heart} size="sm" color={item.isFavorited ? "$red600" : "$coolGray600"} fill={item.isFavorited ? "$red600" : "transparent"} /> 
          </Pressable>
        </Box>

        <VStack space="xs">
          <Text size="2xs" color="$coolGray400" textTransform="uppercase" fontWeight="bold">
            {item.brand.name || "Sneaker"}
          </Text>

          <Heading size="sm" numberOfLines={1} minHeight={40} color="$textDark900">
            {item.productName}
          </Heading>

          <HStack alignItems="center" space="xs">
            <Icon as={StarIcon} size="2xs" color="$amber400" fill="$amber400" />
            <Text size="xs" color="$coolGray500" fontWeight="medium">
              {item.averageRating.avgRating} / 5
            </Text>
          </HStack>
          
          <HStack alignItems="flex-end" space="xs" mt="$1">
            <Text size="md" fontWeight="$bold" color="$red600">
              {formatCurrency(item.price)}
            </Text>

          </HStack>
        </VStack>
      </Box>
    </TouchableOpacity>
  );
};
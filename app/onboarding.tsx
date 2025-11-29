import React, { useState, useRef } from "react";
import { Dimensions, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { 
  Box, VStack, Text, Heading, Button, ButtonText, Image, HStack, Center 
} from "@gluestack-ui/themed";

const { width, height } = Dimensions.get("window");

// Dữ liệu cho 3 màn hình trượt
const DATA = [
  {
    id: "1",
    title: "Tìm kiếm dễ dàng",
    desc: "Khám phá hàng ngàn mẫu Sneaker hot nhất thị trường chỉ với vài cú chạm.",
    image: "https://static.nike.com/a/images/c_limit,w_592,f_auto/t_product_v1/u_126ab356-44d8-4a06-89b4-fcdcc8df0245,c_scale,fl_relative,w_1.0,h_1.0,m_fl_relative/a0653556-32b0-4660-8488-842279c73e04/air-jordan-1-low-se-shoes-H7DD5v.png",
  },
  {
    id: "2",
    title: "Thanh toán an toàn",
    desc: "Hỗ trợ nhiều phương thức thanh toán bảo mật và tiện lợi cho bạn.",
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/99486859-0ff3-46b4-949b-2d16af2ad421/custom-nike-dunk-low-by-you-su23.png",
  },
  {
    id: "3",
    title: "Giao hàng thần tốc",
    desc: "Nhận giày yêu thích ngay tại nhà với dịch vụ vận chuyển siêu tốc.",
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/b1bcbca4-e853-4df7-b329-5be3c61ee057/dunk-low-retro-shoe-66RGqF.png",
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Hàm cập nhật chấm tròn (indicator) khi trượt
  const handleScroll = (event: any) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(slideIndex);
  };

  // Hàm hoàn tất onboarding
  const finishOnboarding = async () => {
    try {
      // Lưu đánh dấu vào bộ nhớ
      await AsyncStorage.setItem("hasLaunched", "true");
      // Chuyển sang màn hình Welcome (thay thế màn hình hiện tại để không back lại được)
      router.replace("/welcome");
    } catch (error) {
      console.error("Lỗi lưu AsyncStorage:", error);
    }
  };

  return (
    <Box flex={1} bg="$white">
      <SafeAreaView style={{ flex: 1 }}>
        
        {/* Slider */}
        <FlatList
          ref={flatListRef}
          data={DATA}
          horizontal
          pagingEnabled // Quan trọng: giúp trượt từng trang một
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <VStack width={width} height={height * 0.6} justifyContent="center" alignItems="center" px="$5">
              <Image
                source={{ uri: item.image }}
                alt={item.title}
                w="$full"
                h={300}
                resizeMode="contain"
                mb="$10"
              />
              <Heading size="2xl" textAlign="center" mb="$3">
                {item.title}
              </Heading>
              <Text textAlign="center" color="$coolGray500" px="$4">
                {item.desc}
              </Text>
            </VStack>
          )}
        />

        {/* Footer: Chấm tròn & Nút */}
        <VStack height={height * 0.25} justifyContent="space-between" px="$5" pb="$5">
          {/* Chấm tròn indicator */}
          <HStack justifyContent="center" gap="$2">
            {DATA.map((_, index) => (
              <Box
                key={index}
                w={currentIndex === index ? 24 : 8}
                h={8}
                bg={currentIndex === index ? "$black" : "$coolGray300"}
                borderRadius="$full"
              />
            ))}
          </HStack>

          {/* Nút Tiếp tục / Bắt đầu */}
          <Button
            size="xl"
            bg="$black"
            borderRadius="$full"
            onPress={() => {
              if (currentIndex < DATA.length - 1) {
                // Trượt tới trang tiếp theo
                flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
              } else {
                // Hoàn tất
                finishOnboarding();
              }
            }}
          >
            <ButtonText fontWeight="bold">
              {currentIndex === DATA.length - 1 ? "Bắt đầu ngay" : "Tiếp tục"}
            </ButtonText>
          </Button>
        </VStack>

      </SafeAreaView>
    </Box>
  );
}
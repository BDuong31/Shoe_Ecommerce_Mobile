import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context"; // Import chuẩn cho tai thỏ/dynamic island
import { 
  Box, 
  VStack, 
  Text, 
  Heading, 
  Button, 
  ButtonText, 
  Image,
  Center
} from "@gluestack-ui/themed";
import { router } from "expo-router";

export default function WelcomeScreen() {
  return (
    // Box bao ngoài cùng để giữ màu nền trắng cho toàn màn hình
    <Box flex={1} bg="$white">
      <StatusBar style="dark" />
      
      {/* SafeAreaView giúp nội dung không bị che bởi tai thỏ hoặc thanh home ảo */}
      <SafeAreaView style={{ flex: 1 }}>
        
        {/* Thêm px="$5" để nội dung cách lề trái phải, không bị dính mép */}
        <VStack flex={1} justifyContent="space-between" px="$5" pb="$5">
          
          {/* Phần 1: Hình Ảnh */}
          <Center flex={1}>
             <Image
              source={{
                uri: "https://static.nike.com/a/images/c_limit,w_592,f_auto/t_product_v1/u_126ab356-44d8-4a06-89b4-fcdcc8df0245,c_scale,fl_relative,w_1.0,h_1.0,m_fl_relative/a0653556-32b0-4660-8488-842279c73e04/air-jordan-1-low-se-shoes-H7DD5v.png",
              }}
              alt="Baso Sneaker"
              resizeMode="contain"
              // Sử dụng prop của Gluestack thay vì style thuần
              w="$full"
              h={300} 
            />
          </Center>

          {/* Phần 2: Nội dung Text và Nút */}
          <VStack gap="$lg" mb="$4">
            <Box>
              <Heading size="3xl" color="$black" fontWeight="$bold">
                Baso Store
              </Heading>
              <Text size="lg" color="$coolGray500" mt="$2" lineHeight="$md">
                Thế giới Sneaker chính hãng.{"\n"}Chất lượng đỉnh cao, phong cách dẫn đầu.
              </Text>
            </Box>

            <VStack gap="$md">
              {/* Nút Bắt đầu */}
              <Button 
                size="xl" 
                variant="solid" 
                action="primary" 
                bg="$black" 
                borderRadius="$full"
                // Ví dụ điều hướng thật
                onPress={() => router.push("/(auth)/login")} 
              >
                <ButtonText fontWeight="$bold" color="$white">
                  Bắt đầu ngay
                </ButtonText>
              </Button>

              {/* Nút Đăng nhập */}
              <Button 
                size="xl" 
                variant="outline" 
                action="secondary" 
                borderColor="$coolGray300"
                borderRadius="$full"
                onPress={() => router.push("/(auth)/login")}
              >
                <ButtonText color="$coolGray800" fontWeight="$medium">
                  Tôi đã có tài khoản
                </ButtonText>
              </Button>
            </VStack>
          </VStack>

        </VStack>
      </SafeAreaView>
    </Box>
  );
}
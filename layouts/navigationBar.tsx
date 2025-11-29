import React from 'react';
import { TouchableOpacity, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Box, Text, VStack, Center } from '@gluestack-ui/themed';
import { Home, Search, ShoppingBag, User } from 'lucide-react-native';

const allowedTabs = ["index", "search/index", "shop/index", "user/index" ];

export const BottomTabs = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const focusedRoute = state.routes[state.index];
  const focusedDescriptor = descriptors[focusedRoute.key];
  const focusedOptions = focusedDescriptor.options;

  const tabBarStyle = focusedOptions.tabBarStyle as any;
  if (tabBarStyle?.display === "none") {
    return null;
  }
  const filteredRoutes = state.routes.filter(
    (route) => allowedTabs.includes(route.name)
  );

  return (
    <Box 
      position="absolute"
      bottom={Platform.OS === 'ios' ? 25 : 15}
      left={20}
      right={20}
      bg="$white"
      borderRadius="$full"
      height={70}
      shadowColor="#000"
      shadowOffset={{ width: 0, height: 10 }}
      shadowOpacity={0.1}
      shadowRadius={10}
      elevation={5}
      flexDirection="row"
      alignItems="center"
      justifyContent="space-around"
      borderWidth={1}
      borderColor="$coolGray100"
    >

      {filteredRoutes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === state.routes.indexOf(route);

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        let IconComponent;
        let label = "";
        
        switch (true) {
          case route.name === 'index':
            IconComponent = Home;
            label = "Home";
            break;
          case route.name === 'search/index':
            IconComponent = Search;
            label = "Search";
            break;
          case route.name === 'shop/index':
            IconComponent = ShoppingBag;
            label = "Shop";
            break;
          case (/user/i.test(route.name)):
            IconComponent = User;
            label = "Profile";
            break;
          default:
            IconComponent = Home;
        }

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.8}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <VStack alignItems="center" space="xs">
              <Center 
                bg={isFocused ? "$black" : "transparent"} 
                w={40} h={40} 
                borderRadius="$full"
              >
                <IconComponent 
                  size={20} 
                  color={isFocused ? "#fff" : "#999"} 
                  strokeWidth={isFocused ? 2.5 : 2}
                />
              </Center>
            </VStack>
          </TouchableOpacity>
        );
      })}

    </Box>
  );
};

import React from "react";
import { Tabs } from "expo-router";
import { BottomTabs } from "@/layouts/navigationBar";
import { ProfileProvider } from "@/context/user-context";
import { CartProvider } from "@/context/cart-context";

export default function MainLayout() {
  return (
    <ProfileProvider>
      <CartProvider>
        <Tabs
          screenOptions={{ headerShown: false }}
          tabBar={(props) => <BottomTabs {...props} />}
        >
          <Tabs.Screen name="index" />  
          <Tabs.Screen name="search/index" /> 
          <Tabs.Screen name="shop/index" />   

          <Tabs.Screen 
            name="product/[id]/index" 
            options={{ 
              href: null,
              tabBarStyle: { display: 'none' } 
            }} 
          />
          <Tabs.Screen 
            name="cart/index" 
            options={{ 
              href: null,
              tabBarStyle: { display: 'none' } 
            }} 
          />
          <Tabs.Screen 
            name="checkout/index" 
            options={{ 
              href: null,
              tabBarStyle: { display: 'none' } 
            }} 
          />

          <Tabs.Screen 
            name="payment/[id]/index" 
            options={{ 
              href: null,
              tabBarStyle: { display: 'none' } 
            }} 
          />
          <Tabs.Screen 
            name="order-result/[id]/index" 
            options={{ 
              href: null,
              tabBarStyle: { display: 'none' },
            }} 
          />

          // Tab cho screeen User/account
          <Tabs.Screen
            name="user/account/profile/index"
            options={{ 
              href: null,
              tabBarStyle: { display: 'none' }
               
            }} 
          />
          <Tabs.Screen name="user/account/addresses/index"/> 
          <Tabs.Screen name="user/account/password/index"/>    

          <Tabs.Screen name="user/purchase/index"/>
          <Tabs.Screen name="user/purchase/orders/[id]/index"/>
          <Tabs.Screen name="user/purchase/cancellation/[id]/index"/>

          // Tab cho screen User/wishlist
          <Tabs.Screen name="user/wishlist/index"/>

          // Tab cho screen User/vouchers/
          <Tabs.Screen name="user/vouchers/index"/>
        </Tabs>
      </CartProvider>
    </ProfileProvider>
  );
}
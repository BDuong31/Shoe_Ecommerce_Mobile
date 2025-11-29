import React, { useEffect, useState, useMemo } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Pressable, Icon, Spinner, Center,
  Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, 
  ActionsheetDragIndicator, ActionsheetItem, ActionsheetItemText
} from "@gluestack-ui/themed";
import { FlatList, ScrollView, RefreshControl, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { 
  Filter, LayoutGrid, List as ListIcon, ChevronDown, Check
} from "lucide-react-native";

import { getProducts } from "@/apis/product";
import { getCategories } from "@/apis/category";
import { ProductCard } from "@/components/product/ProductCard";
import { IProductDetails } from "@/interfaces/product";
import { ICategory } from "@/interfaces/category";
import SplashScreen from "@/components/loading";

type SortOption = 'default' | 'price_asc' | 'price_desc';

export default function ShopScreen() {
  const [products, setProducts] = useState<IProductDetails[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [selectedCat, setSelectedCat] = useState('all');
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [showSortSheet, setShowSortSheet] = useState(false);

  const fetchData = async () => {
    try {
      const [resProducts, resCategories] = await Promise.all([
        getProducts(),
        getCategories()
      ]);

      let productData = [];
      if (resProducts?.result?.data) productData = resProducts.result.data;
      else if (Array.isArray(resProducts?.result)) productData = resProducts.result;
      else if (Array.isArray(resProducts)) productData = resProducts;
      setProducts(productData);

      let categoryData = [];
      if (resCategories?.result?.data) categoryData = resCategories.result.data;
      else if (Array.isArray(resCategories?.result)) categoryData = resCategories.result;
      else if (Array.isArray(resCategories)) categoryData = resCategories;
      setCategories([{ id: 'all', name: 'All' }, ...categoryData]);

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

  const processedProducts = useMemo(() => {
    let data = [...products];

    if (selectedCat !== 'all') {
      data = data.filter(p => p.categoryId === selectedCat);
    }

    if (sortOption === 'price_asc') {
      data.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortOption === 'price_desc') {
      data.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return data;
  }, [products, selectedCat, sortOption]);

  const handleSelectSort = (option: SortOption) => {
    setSortOption(option);
    setShowSortSheet(false);
  };

  const ShopHeader = () => (
    <VStack space="md" pb="$4" bg="$white">
      <Box py="$2" alignItems="center" justifyContent="center">
        <Heading size="lg">Shop</Heading>
      </Box>

      <HStack justifyContent="space-between" alignItems="center">
        <Pressable 
            onPress={() => setShowSortSheet(true)}
            flexDirection="row" alignItems="center" 
            bg="$coolGray50" px="$4" py="$2" borderRadius="$full"
            borderWidth={1} borderColor="$coolGray200"
        >
            <Icon as={Filter} size="sm" color="$coolGray800" mr="$2"/>
            <Text size="sm" fontWeight="bold" color="$coolGray800">
                {sortOption === 'default' ? 'Sort' : 
                 sortOption === 'price_asc' ? 'Price: Low to High' : 'Price: High to Low'}
            </Text>
            <Icon as={ChevronDown} size="sm" color="$coolGray500" ml="$2"/>
        </Pressable>

        <HStack bg="$coolGray50" borderRadius="$full" borderWidth={1} borderColor="$coolGray200">
            <Pressable 
                p="$1.5" borderRadius="$full" 
                bg={layout === 'grid' ? "$white" : "transparent"}
                shadowColor={layout === 'grid' ? "#000" : "transparent"}
                shadowOpacity={layout === 'grid' ? 0.1 : 0}
                elevation={layout === 'grid' ? 2 : 0}
                onPress={() => setLayout('grid')}
            >
                <Icon as={LayoutGrid} size="sm" color={layout === 'grid' ? "$black" : "$coolGray400"} />
            </Pressable>
            <Pressable 
                p="$1.5" borderRadius="$full"
                bg={layout === 'list' ? "$white" : "transparent"}
                shadowColor={layout === 'list' ? "#000" : "transparent"}
                shadowOpacity={layout === 'list' ? 0.1 : 0}
                elevation={layout === 'list' ? 2 : 0}
                onPress={() => setLayout('list')}
            >
                <Icon as={ListIcon} size="sm" color={layout === 'list' ? "$black" : "$coolGray400"} />
            </Pressable>
        </HStack>
      </HStack>

      <Box>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
                {categories.map((cat) => {
                    const isActive = selectedCat === cat.id;
                    return (
                        <Pressable 
                            key={cat.id}
                            onPress={() => setSelectedCat(String(cat.id))}
                            bg={isActive ? "$black" : "$white"}
                            borderWidth={1} borderColor={isActive ? "$black" : "$coolGray300"}
                            px="$5" py="$2"
                            borderRadius="$full"
                        >
                            <Text 
                                color={isActive ? "$white" : "$coolGray800"} 
                                fontWeight={isActive ? "bold" : "medium"}
                                size="sm"
                            >
                                {cat.name}
                            </Text>
                        </Pressable>
                    )
                })}
            </HStack>
        </ScrollView>
      </Box>
    </VStack>
  );

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <Box flex={1}>
        <FlatList
            data={processedProducts}
            keyExtractor={(item) => String(item.id)}
            ListHeaderComponent={ShopHeader}
            stickyHeaderIndices={[0]} 
            renderItem={({ item }) => (
                <Box flex={layout === 'grid' ? 0.5 : 1} mb="$4">
                    <ProductCard 
                        item={item} 
                        onPress={() => router.push({ pathname: "/product/[id]", params: { id: String(item.id) } })}
                    />
                </Box>
            )}
            key={layout}
            numColumns={layout === 'grid' ? 2 : 1}
            columnWrapperStyle={layout === 'grid' ? { justifyContent: 'space-between', gap: 12 } : undefined}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000"/>}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
            ListEmptyComponent={
                <Center mt="$10"><Text color="$coolGray500">No products found</Text></Center>
            }
        />

        <Actionsheet isOpen={showSortSheet} onClose={() => setShowSortSheet(false)} zIndex={999}>
            <ActionsheetBackdrop />
            <ActionsheetContent h="$72" zIndex={999}>
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                <Box px="$4" py="$2" w="$full">
                    <Heading size="md" mb="$2">Sort by</Heading>
                </Box>
                <ActionsheetItem onPress={() => handleSelectSort('default')}>
                    <ActionsheetItemText fontWeight={sortOption === 'default' ? 'bold' : 'normal'}>
                        Default
                    </ActionsheetItemText>
                    {sortOption === 'default' && <Icon as={Check} size="sm" color="$black" ml="auto"/>}
                </ActionsheetItem>
                <ActionsheetItem onPress={() => handleSelectSort('price_desc')}>
                    <ActionsheetItemText fontWeight={sortOption === 'price_desc' ? 'bold' : 'normal'}>
                        Price: High to Low
                    </ActionsheetItemText>
                    {sortOption === 'price_desc' && <Icon as={Check} size="sm" color="$black" ml="auto"/>}
                </ActionsheetItem>
                <ActionsheetItem onPress={() => handleSelectSort('price_asc')}>
                    <ActionsheetItemText fontWeight={sortOption === 'price_asc' ? 'bold' : 'normal'}>
                        Price: Low to High
                    </ActionsheetItemText>
                    {sortOption === 'price_asc' && <Icon as={Check} size="sm" color="$black" ml="auto"/>}
                </ActionsheetItem>
            </ActionsheetContent>
        </Actionsheet>
      </Box>
    </SafeAreaView>
  );
}
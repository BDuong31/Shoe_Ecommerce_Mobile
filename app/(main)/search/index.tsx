import React, { useEffect, useState, useCallback } from "react";
import { 
  Box, VStack, HStack, Input, InputField, InputIcon, InputSlot, 
  Icon, Spinner, Center, Text
} from "@gluestack-ui/themed";
import { FlatList, Keyboard, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Search as SearchIcon, ChevronLeft, X } from "lucide-react-native";

import { searchProducts } from "@/apis/product";
import { ProductCard } from "@/components/product/ProductCard";
import { IProductDetails } from "@/interfaces/product";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function SearchScreen() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<IProductDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedKeyword = useDebounce(keyword, 500);

  const performSearch = useCallback(async (searchTerm: string) => {
    if (!searchTerm.trim()) {
        setResults([]);
        return;
    }

    setIsLoading(true);
    setHasSearched(true);
    try {
        const res = await searchProducts(searchTerm);
        if (res && Array.isArray(res)) {
             setResults(res);
        } else if (res?.result) {
             setResults(Array.isArray(res.result) ? res.result : []);
        } else if (res?.data) {
             setResults(Array.isArray(res.data) ? res.data : []);
        }
        
    } catch (error) {
        console.error("Search error:", error);
        setResults([]);
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debouncedKeyword) {
        performSearch(debouncedKeyword);
    } else {
        setResults([]);
        setHasSearched(false);
    }
  }, [debouncedKeyword, performSearch]);

  const clearSearch = () => {
    setKeyword("");
    setResults([]);
    setHasSearched(false);
    Keyboard.dismiss();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={['top', 'left', 'right']}>
      <VStack space="md" flex={1}>
        <HStack px="$4" py="$2" alignItems="center" space="md" borderBottomWidth={1} borderColor="$coolGray100">
            <TouchableOpacity onPress={() => router.back()}>
                <Icon as={ChevronLeft} size="xl" color="$black" />
            </TouchableOpacity>

            <Input flex={1} size="xl" borderRadius="$full" bg="$coolGray50" borderWidth={0}>
                <InputSlot>
                  <InputIcon as={SearchIcon} ml="$3" color="$coolGray400"/>
                </InputSlot>
                <InputField 
                    placeholder="Search products..." 
                    value={keyword}
                    onChangeText={setKeyword}
                    autoFocus={true}
                    returnKeyType="search"
                />
                {keyword.length > 0 && (
                    <InputSlot pr="$3" onPress={clearSearch}>
                        <Icon as={X} size="sm" color="$coolGray400"/>
                    </InputSlot>
                )}
            </Input>
        </HStack>

        <Box flex={1} px="$4">
            {isLoading ? (
                <Center flex={1}>
                    <Spinner size="large" color="$black" />
                </Center>
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => String(item.id)}
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: 'space-between', gap: 12 }}
                    contentContainerStyle={{ paddingBottom: 40, paddingTop: 10 }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => (
                        <Box flex={0.5} mb="$4">
                            <ProductCard 
                                item={item} 
                                onPress={() => router.push({ pathname: "/product/[id]", params: { id: String(item.id) } })}
                            />
                        </Box>
                    )}
                    ListEmptyComponent={
                        hasSearched ? (
                            <Center mt="$20">
                                <Icon as={SearchIcon} size="4xl" color="$coolGray200" mb="$4" />
                                <Text color="$coolGray500" size="md">No results found for "{keyword}"</Text>
                            </Center>
                        ) : (
                            <Center mt="$20">
                                <Text color="$coolGray400">Type to search for shoes...</Text>
                            </Center>
                        )
                    }
                />
            )}
        </Box>
      </VStack>
    </SafeAreaView>
  );
}
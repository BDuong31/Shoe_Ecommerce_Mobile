import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Box, Spinner, Center } from "@gluestack-ui/themed";

export default function Index() {
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);

  useEffect(() => {
    const checkFirstLaunch = async () => {
      try {
        const value = await AsyncStorage.getItem("hasLaunched");
        
        if (value === null) {
          setIsFirstLaunch(true);
        } else {
          setIsFirstLaunch(false);
        }
      } catch (error) {
        setIsFirstLaunch(false);
      }
    };

    checkFirstLaunch();
  }, []);

  if (isFirstLaunch === null) {
    return (
      <Box flex={1} bg="$white" justifyContent="center" alignItems="center">
        <Center>
          <Spinner size="large" color="$black" />
        </Center>
      </Box>
    );
  }

  if (isFirstLaunch === true) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(main)" />;
}
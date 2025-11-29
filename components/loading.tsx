import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, StatusBar } from 'react-native';
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withTiming, 
    withRepeat, 
    Easing,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
    backgroundColor?: string;
}

export default function SplashScreen({
    backgroundColor = '#ffffff',
}: SplashScreenProps) {
    const [mounted, setMounted] = useState(false);

    const scale1 = useSharedValue(1.6);
    const rotate1 = useSharedValue(270);
    const opacity1 = useSharedValue(0.25);
    const borderRadius1 = useSharedValue(25);

    const scale2 = useSharedValue(1);
    const rotate2 = useSharedValue(0);
    const opacity2 = useSharedValue(1);
    const borderRadius2 = useSharedValue(25);
    
    const animatedStyle1 = useAnimatedStyle(() => {
        return {
            transform: [
                { scale: scale1.value },
                { rotate: `${rotate1.value}deg` },
            ],
            opacity: opacity1.value,
            borderRadius: borderRadius1.value,
        };
    });
    
    const animatedStyle2 = useAnimatedStyle(() => {
        return {
            transform: [
                { scale: scale2.value },
                { rotate: `${rotate2.value}deg` },
            ],
            opacity: opacity2.value,
            borderRadius: borderRadius2.value,
        };
    });
    
    useEffect(() => {
        setMounted(true);
        
        const animationConfig = {
            duration: 3200, 
            easing: Easing.linear,
        };

        scale1.value = withRepeat(withTiming(1, animationConfig), -1, true);
        rotate1.value = withRepeat(withTiming(0, animationConfig), -1, true);
        opacity1.value = withRepeat(withTiming(1, animationConfig), -1, true);
        borderRadius1.value = withRepeat(withTiming(50, animationConfig), -1, true);

        scale2.value = withRepeat(withTiming(1.2, animationConfig), -1, true);
        rotate2.value = withRepeat(withTiming(270, animationConfig), -1, true);
        opacity2.value = withRepeat(withTiming(0.25, animationConfig), -1, true);
        borderRadius2.value = withRepeat(withTiming(50, animationConfig), -1, true);
        
    }, []); 

    if (!mounted) { 
        return null;
    }

    return (
        <View style={[styles.container, { backgroundColor: backgroundColor }]}>
            <StatusBar hidden={true} />
            
            <Animated.View
                style={[
                    styles.boxCommon,
                    styles.box1,
                    animatedStyle1,
                ]}
            />
            
            <Animated.View
                style={[
                    styles.boxCommon,
                    styles.box2,
                    animatedStyle2,
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: width,
        height: height,
        zIndex: 9998,
        justifyContent: 'center',
        alignItems: 'center',
    },
    boxCommon: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    box1: {
        width: 100,
        height: 100,
        borderWidth: 1,
        borderColor: 'gray', 
    },
    box2: {
        width: 120,
        height: 120,
        borderWidth: 6,
        borderColor: 'lightgray', 
    }
});
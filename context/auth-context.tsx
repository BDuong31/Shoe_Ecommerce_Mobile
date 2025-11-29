import React, { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = process.env.KEYTOKEN_KEY_MOBILE || 'baso_access_token_mobile';
interface AuthContextType {
    token: string | null;
    setToken: (token: string | null) => Promise<void>; 
    isAuthenticated: boolean;
    isLoading: boolean; 
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setTokenState] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);

    useEffect(() => {
        const loadToken = async () => {
            try {
                const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
                if (storedToken) {
                    setTokenState(storedToken);
                }
            } catch (error) {
                console.error("Lỗi đọc token:", error);
            } finally {
                setIsLoading(false); // Dù có hay không cũng báo là load xong
            }
        };
        loadToken();
    }, []);

    // 3. Hàm setToken (Thay thế logic sessionStorage)
    const setToken = async (newToken: string | null) => {
        
        setTokenState(newToken);

        if (newToken) {
            await AsyncStorage.setItem(TOKEN_KEY, newToken);
        } else {
            await AsyncStorage.removeItem(TOKEN_KEY);
        }
    };

    const isAuthenticated = !!token;

    return (
        <AuthContext.Provider value={{ token, setToken, isAuthenticated, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth phải được sử dụng trong AuthProvider');
    }
    return context;
}
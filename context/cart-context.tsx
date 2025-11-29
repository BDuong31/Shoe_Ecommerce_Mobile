import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import { ICart, ICartItem } from '@/interfaces/cart';
import { useAuth } from './auth-context';
import { useUserProfile } from './user-context';
import { createCart, getCartByUserId, getCartItemByCartId } from '@/apis/cart';

interface CartContextType {
    cart: ICart | undefined;
    setCart: (cart: ICart | undefined) => void;
    cartItem: ICartItem[] | undefined;
    setCartItem: (items: ICartItem[] | undefined) => void;
    voucherCode: string | null;
    applyVoucher: (code: string) => Promise<void>; // Chuyển thành Promise
    clearVoucher: () => Promise<void>; // Chuyển thành Promise
    loading: boolean;
    error: Error | null;
    refeshCart: () => Promise<void>;
    refeshCartItem: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth();
    const { userProfile } = useUserProfile();
    
    const [cart, setCart] = useState<ICart | undefined>();
    const [cartItem, setCartItem] = useState<ICartItem[] | undefined>(undefined);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [voucherCode, setVoucherCode] = useState<string | null>(null);

    // 1. Load Voucher từ Storage khi mở App
    useEffect(() => {
        const loadVoucher = async () => {
            try {
                const code = await AsyncStorage.getItem('activeVoucher');
                if (code) {
                    setVoucherCode(code);
                }
            } catch (e) {
                console.error('Failed to load voucher code', e);
            }
        };
        loadVoucher();
    }, []);

    // 2. Hàm lấy giỏ hàng
    const fetchCart = useCallback(async () => {
        if (!isAuthenticated || !userProfile?.id) {
            return;
        }

        setLoading(true);
        setError(null);
        const userId = userProfile.id;

        try {
            const res = await getCartByUserId(userId);
            if (res) {
                setCart(res);
            } else {
                const createRes = await createCart(userId);
                setCart(createRes);
            }
        } catch (err) {
            console.error('Error fetching or creating cart:', err);
            try {
                const createRes = await createCart(userId);
                setCart(createRes);
            } catch (createErr) {
                console.error('Failed to create cart after get failed:', createErr);
                setError(createErr as Error);
            }
        } finally {
            // Chỉ tắt loading ở đây nếu fetchCartItem không chạy ngay sau đó
            // Nhưng logic ở dưới useEffect sẽ trigger fetchCartItem khi cart thay đổi
        }
    }, [isAuthenticated, userProfile]);

    // 3. Hàm lấy Item trong giỏ hàng
    const fetchCartItem = useCallback(async () => {
        if (!cart) {
            setCartItem(undefined);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const response = await getCartItemByCartId(cart.id);
            setCartItem(response);
        } catch (err) {
            console.error('Failed to fetch cart items:', err);
            setError(err as Error);
            setCartItem([]); 
        } finally {
            setLoading(false); 
        }
    }, [cart]); 

    // 4. Effect theo dõi Auth
    useEffect(() => {
        if (isAuthenticated && userProfile) {
            fetchCart();
        } else {
            // Reset khi logout
            setCart(undefined);
            setCartItem(undefined);
            setError(null);
            
            // Xóa voucher trong storage khi logout
            const clearStorage = async () => {
                try {
                    await AsyncStorage.removeItem('activeVoucher');
                    setVoucherCode(null);
                } catch(e) { console.error(e) }
            };
            clearStorage();
            
            setLoading(false);
        }
    }, [isAuthenticated, userProfile, fetchCart]);

    useEffect(() => {
        fetchCartItem();
    }, [cart, fetchCartItem]); 

    const applyVoucher = async (code: string) => {
        try {
            await AsyncStorage.setItem('activeVoucher', code);
            setVoucherCode(code);
        } catch (e) {
            console.error('Error saving voucher', e);
        }
    };

    const clearVoucher = async () => {
        try {
            await AsyncStorage.removeItem('activeVoucher');
            setVoucherCode(null);
        } catch (e) {
            console.error('Error clearing voucher', e);
        }
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                setCart,
                cartItem,
                setCartItem,
                voucherCode,
                applyVoucher,
                clearVoucher,
                loading,
                error,
                refeshCart: fetchCart, 
                refeshCartItem: fetchCartItem, 
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = process.env.TOKEN_KEY_MOBILE || 'baso_access_token_mobile';

export const storage = {
  setToken: async (token: string) => {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Lỗi lưu token:', error);
    }
  },

  getToken: async () => {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      return null;
    }
  },

  clearToken: async () => {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('Lỗi xóa token:', error);
    }
  },
};
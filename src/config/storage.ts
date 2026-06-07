import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// SecureStore compatible keys (no special characters except ., -, _)
const STORAGE_KEYS = {
  LANGUAGE: "app.language",
  CURRENCY: "app.currency",
  THEME: "app.theme",
  USER_PREFS: "app.user.preferences",
};

// In-memory fallback for when storage fails
const memoryStorage = new Map<string, string>();

export const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (Platform.OS === "web") {
        return localStorage.getItem(key);
      }

      // Try SecureStore first
      try {
        const value = await SecureStore.getItemAsync(key);
        if (value !== null) return value;
      } catch (secureStoreError) {
        console.warn(
          "SecureStore failed, trying memory storage:",
          secureStoreError,
        );
      }

      // Fallback to memory storage
      return memoryStorage.get(key) || null;
    } catch (error) {
      console.error("Error getting item from storage:", error);
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      if (Platform.OS === "web") {
        localStorage.setItem(key, value);
        return;
      }

      // Try SecureStore first
      try {
        await SecureStore.setItemAsync(key, value);
      } catch (secureStoreError) {
        console.warn(
          "SecureStore failed, using memory storage:",
          secureStoreError,
        );
        // Fallback to memory storage
        memoryStorage.set(key, value);
      }
    } catch (error) {
      console.error("Error setting item to storage:", error);
      memoryStorage.set(key, value); // Last resort fallback
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      if (Platform.OS === "web") {
        localStorage.removeItem(key);
        return;
      }

      try {
        await SecureStore.deleteItemAsync(key);
      } catch (secureStoreError) {
        console.warn(
          "SecureStore delete failed, using memory storage:",
          secureStoreError,
        );
        memoryStorage.delete(key);
      }
    } catch (error) {
      console.error("Error removing item from storage:", error);
      memoryStorage.delete(key);
    }
  },
};

export { STORAGE_KEYS };


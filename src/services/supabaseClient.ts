/**
 * @file Inisialisasi singleton klien Supabase dengan adapter penyimpanan terenkripsi SecureStore.
 * @layer Services
 */

import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
        "EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY wajib diisi di file .env"
    );
}

const ExpoSecureStoreAdapter = {
    getItem: async (key: string) => {
        try {
            return await SecureStore.getItemAsync(key);
        } catch (error) {
            console.error("[supabaseClient.getItem]", key, error);
            return null;
        }
    },
    setItem: async (key: string, value: string) => {
        try {
            return await SecureStore.setItemAsync(key, value);
        } catch (error) {
            console.error("[supabaseClient.setItem]", key, error);
        }
    },
    removeItem: async (key: string) => {
        try {
            return await SecureStore.deleteItemAsync(key);
        } catch (error) {
            console.error("[supabaseClient.removeItem]", key, error);
        }
    }
};

/** Singleton klien Supabase terkonfigurasi dengan penyimpanan sesi SecureStore. */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: ExpoSecureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
    }
});

/**
 * @file Layanan autentikasi Supabase terisolasi untuk Sign In, Sign Up, Sign Out, sesi, dan subscription.
 * @layer Services
 */

import { supabase } from "./supabaseClient";
import { Session, AuthChangeEvent } from "@supabase/supabase-js";
import type { AuthSession, AuthCredentials, AuthActionResult, SignUpPayload } from "@/types";

/**
 * Memetakan objek sesi internal Supabase ke kontrak domain `AuthSession`.
 *
 * @param session - Objek sesi mentah dari `@supabase/supabase-js`, atau `null`.
 * @returns Objek `AuthSession` tervalidasi, atau `null` bila tidak ada sesi.
 */
export function mapSupabaseSession(session: Session | null): AuthSession | null {
    if (!session) return null;
    const validSession = {
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresAt: session.expires_at ?? null,
        user: {
            id: session.user.id,
            email: session.user.email ?? null,
            metadata: {
                displayName:
                    typeof session.user.user_metadata?.displayName === "string"
                        ? session.user.user_metadata?.displayName
                        : undefined,
                callsign:
                    typeof session.user.user_metadata?.callsign === "string"
                        ? session.user.user_metadata?.callsign
                        : undefined
            }
        }
    };
    return validSession;
}

/**
 * Masuk menggunakan email dan kata sandi melalui Supabase Auth.
 *
 * @param credentials - Kredensial email dan kata sandi pengguna.
 * @returns Objek hasil aksi dengan `error` bernilai `null` bila berhasil.
 */
export async function signInWithEmail(credentials: AuthCredentials): Promise<AuthActionResult> {
    try {
        const { error } = await supabase.auth.signInWithPassword({
            email: credentials.email,
            password: credentials.password
        });

        if (error) {
            console.error("[authService.signInWithEmail]", error);
            return { error: error.message };
        }

        return { error: null };
    } catch (error) {
        console.error("[authService.signInWithEmail]", error);
        return {
            error: error instanceof Error ? error.message : "Terjadi kesalahan tak terduga."
        };
    }
}

/**
 * Mendaftarkan akun baru beserta metadata nama tampilan opsional ke Supabase Auth.
 *
 * @param payload - Email, kata sandi, dan `displayName` opsional.
 * @returns Objek hasil aksi dengan `error` bernilai `null` bila berhasil.
 */
export async function signUpWithEmail(payload: SignUpPayload): Promise<AuthActionResult> {
    try {
        const { error } = await supabase.auth.signUp({
            email: payload.email,
            password: payload.password,
            options: {
                data: {
                    displayName: payload.displayName
                }
            }
        });

        if (error) {
            console.error("[authService.signUpWithEmail]", error);
            return { error: error.message };
        }

        return { error: null };
    } catch (error) {
        console.error("[authService.signUpWithEmail]", error);
        return {
            error: error instanceof Error ? error.message : "Terjadi kesalahan tak terduga."
        };
    }
}

/**
 * Mengakhiri sesi pengguna aktif pada Supabase Auth dan menghapus token lokal.
 *
 * @returns Objek hasil aksi dengan `error` bernilai `null` bila berhasil.
 */
export async function signOutUser(): Promise<AuthActionResult> {
    try {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error("[authService.signOutUser]", error);
            return { error: error.message };
        }

        return { error: null };
    } catch (error) {
        console.error("[authService.signOutUser]", error);
        return {
            error: error instanceof Error ? error.message : "Terjadi kesalahan tak terduga."
        };
    }
}

/**
 * Mengambil sesi autentikasi aktif saat ini dari penyimpanan lokal terenkripsi.
 *
 * @returns Sesi aktif bertipe `AuthSession`, atau `null` bila belum masuk atau gagal.
 */
export async function getCurrentSession(): Promise<AuthSession | null> {
    try {
        const { data, error } = await supabase.auth.getSession();

        if (error) {
            console.error("[authService.getCurrentSession]", error);
            return null;
        }

        return mapSupabaseSession(data.session);
    } catch (error) {
        console.error("[authService.getCurrentSession]", error);
        return null;
    }
}

/**
 * Mendaftarkan listener perubahan status autentikasi secara real-time.
 *
 * @param onChange - Callback yang dipanggil setiap kali event auth berubah.
 * @returns Fungsi cleanup untuk menghentikan subscription (`unsubscribe`).
 */
export function subscribeAuthState(
    onChange: (event: AuthChangeEvent, session: AuthSession | null) => void
): () => void {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
        onChange(event, mapSupabaseSession(session));
    });

    return () => {
        data.subscription.unsubscribe();
    };
}

/**
 * @file Fungsi murni sanitasi dan validasi input formulir autentikasi (Sign In & Sign Up).
 * @layer Utils
 */

import { AUTH_CONFIG } from "@/constants/config";
import type {
  AuthValidationInput,
  AuthValidationResult,
} from "@/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Membersihkan spasi berlebih dan menormalkan huruf kecil pada alamat email.
 *
 * @param rawEmail - Email mentah dari input pengguna.
 * @returns Email yang sudah di-trim dan lowercase.
 */
export function sanitizeEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

/**
 * Memeriksa apakah format alamat email valid secara sintaksis.
 *
 * @param email - Alamat email yang sudah dibersihkan.
 * @returns `true` bila format email valid.
 */
export function isValidEmailFormat(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}

/**
 * Memvalidasi dan menyaring input Sign In / Sign Up sebelum dikirim ke `authService`.
 *
 * @param input - Data formulir mentah beserta mode autentikasi aktif.
 * @returns Hasil validasi dengan pesan error ramah pengguna bila tidak valid.
 */
export function validateAuthInput(
  input: AuthValidationInput,
): AuthValidationResult {
  const sanitizedEmail = sanitizeEmail(input.email);
  const trimmedName = input.displayName?.trim();
  const sanitizedDisplayName = trimmedName ? trimmedName : undefined;

  if (!sanitizedEmail) {
    return {
      valid: false,
      error: "Email wajib diisi.",
      sanitizedEmail,
      sanitizedDisplayName,
    };
  }

  if (!isValidEmailFormat(sanitizedEmail)) {
    return {
      valid: false,
      error: "Format email tidak valid.",
      sanitizedEmail,
      sanitizedDisplayName,
    };
  }

  if (input.password.length < AUTH_CONFIG.MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      error: `Kata sandi minimal ${AUTH_CONFIG.MIN_PASSWORD_LENGTH} karakter.`,
      sanitizedEmail,
      sanitizedDisplayName,
    };
  }

  return {
    valid: true,
    error: null,
    sanitizedEmail,
    sanitizedDisplayName,
  };
}

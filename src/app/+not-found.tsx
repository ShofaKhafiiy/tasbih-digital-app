/**
 * @file Halaman fallback 404 saat pengguna mengakses rute yang tidak terdaftar.
 * @layer App / Screens
 */

import { Link } from "expo-router";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppStyles } from "@/styles";

/** Layar Not Found dengan tautan kembali ke Beranda. */
export default function NotFound() {
  const { global, component } = useAppStyles();

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <View style={component.notFoundWrap}>
        <Text style={component.notFoundCode}>404</Text>
        <Text style={component.notFoundTitle}>Halaman tidak ditemukan</Text>
        <Link href="/" style={component.notFoundLink}>
          Kembali ke Beranda
        </Link>
      </View>
    </SafeAreaView>
  );
}

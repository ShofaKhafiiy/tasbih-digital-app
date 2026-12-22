# 06 — Template Layar Device Access (`src/app/<nama>.tsx`)

Gunakan template ini saat soal modifikasi Modul 5 meminta halaman baru untuk menampilkan fitur perangkat keras (Permission + Hardware Data, `expo-document-picker`, atau `expo-camera`).

---

## Template A — Permission + Data Lokasi / Sensor + Null-Safety

```tsx
/**
 * @file Layar demo akses perangkat keras dengan penanganan izin dan null-safety.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import { useTheme } from "@/context/ThemeContext";
import {
  getDeviceCoordinates,
  requestLocationPermission,
  type SimpleLocationData,
  type SimplePermissionStatus,
} from "@/services/deviceLocationService";
import { useAppStyles } from "@/styles";

/** Layar lokasi perangkat dengan guard izin dan fallback nilai null. */
export default function DeviceLocationScreen() {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();

  const [permission, setPermission] =
    useState<SimplePermissionStatus>("undetermined");
  const [location, setLocation] = useState<SimpleLocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleRequestAndFetch() {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const status = await requestLocationPermission();
      setPermission(status);
      if (status !== "granted") {
        setErrorMessage("Izin lokasi belum diberikan.");
        return;
      }
      const coords = await getDeviceCoordinates();
      setLocation(coords);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal mengakses lokasi."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    handleRequestAndFetch();
  }, []);

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent}>
        <Header title="Akses Perangkat" subtitle="Status izin & data hardware" />

        <View style={[component.card, { marginBottom: 16 }]}>
          <Text style={component.sectionLabel}>
            Status Izin: {permission}
          </Text>

          {errorMessage ? (
            <Text style={{ color: colors.danger ?? "#DC2626", marginTop: 8 }}>
              {errorMessage}
            </Text>
          ) : null}

          <Text style={[component.bodyText, { marginTop: 8 }]}>
            Latitude: {location?.latitude?.toFixed(5) ?? "Belum tersedia"}
          </Text>
          <Text style={component.bodyText}>
            Longitude: {location?.longitude?.toFixed(5) ?? "Belum tersedia"}
          </Text>
          <Text style={component.bodyText}>
            Akurasi:{" "}
            {location?.accuracy != null
              ? `${Math.round(location.accuracy)} m`
              : "Tidak diketahui"}
          </Text>
        </View>

        <Pressable
          onPress={handleRequestAndFetch}
          disabled={isLoading}
          style={[global.primaryButton, { marginBottom: 12 }]}
          accessibilityRole="button"
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={global.primaryButtonText}>
              {permission === "granted" ? "Perbarui Data" : "Minta Izin"}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          style={global.ghostButton}
          accessibilityRole="button"
        >
          <Text style={global.ghostButtonText}>Kembali</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
```

---

## Template B — Document Picker (`expo-document-picker`)

> Pastikan paket sudah terpasang: `npx expo install expo-document-picker`

```tsx
/**
 * @file Layar pemilihan berkas menggunakan expo-document-picker.
 * @layer App / Screens
 */

import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import { useAppStyles } from "@/styles";

/** Layar pilih dokumen dengan pengecekan result.canceled dan null-safety aset. */
export default function PickDocumentScreen() {
  const { global, component } = useAppStyles();
  const [selectedFile, setSelectedFile] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  async function handlePickDocument() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0] ?? null;
      setSelectedFile(asset);
    } catch (error) {
      console.error("[PickDocumentScreen.handlePickDocument]", error);
      Alert.alert("Gagal", "Tidak dapat membuka pemilih dokumen.");
    }
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent}>
        <Header title="Pilih Dokumen" subtitle="expo-document-picker" />

        <View style={[component.card, { marginBottom: 16 }]}>
          <Text style={component.bodyText}>
            Nama: {selectedFile?.name ?? "Belum ada berkas dipilih"}
          </Text>
          <Text style={component.bodyText}>
            Tipe MIME: {selectedFile?.mimeType ?? "-"}
          </Text>
          <Text style={component.bodyText}>
            Ukuran:{" "}
            {selectedFile?.size != null ? `${selectedFile.size} byte` : "-"}
          </Text>
        </View>

        <Pressable
          onPress={handlePickDocument}
          style={[global.primaryButton, { marginBottom: 12 }]}
          accessibilityRole="button"
        >
          <Text style={global.primaryButtonText}>Pilih Berkas</Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          style={global.ghostButton}
          accessibilityRole="button"
        >
          <Text style={global.ghostButtonText}>Kembali</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
```

---

## Template C — Kamera (`expo-camera`)

> Pastikan paket sudah terpasang: `npx expo install expo-camera`

```tsx
/**
 * @file Layar kamera dengan guard useCameraPermissions dan toggle kamera depan/belakang.
 * @layer App / Screens
 */

import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppStyles } from "@/styles";

/** Layar preview kamera dengan conditional rendering untuk status izin. */
export default function CameraScreen() {
  const { global, component } = useAppStyles();
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();

  // 1. Guard saat status izin masih dimuat
  if (!permission) {
    return (
      <SafeAreaView style={global.container} edges={["top", "bottom"]}>
        <View style={global.scrollContent}>
          <Text style={component.bodyText}>Memeriksa izin kamera...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 2. Guard saat izin kamera belum diberikan
  if (!permission.granted) {
    return (
      <SafeAreaView style={global.container} edges={["top", "bottom"]}>
        <View style={global.scrollContent}>
          <Text style={[component.bodyText, { marginBottom: 12 }]}>
            Aplikasi memerlukan izin kamera untuk menampilkan pratinjau.
          </Text>
          <Pressable
            onPress={requestPermission}
            style={[global.primaryButton, { marginBottom: 12 }]}
            accessibilityRole="button"
          >
            <Text style={global.primaryButtonText}>Izinkan Kamera</Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            style={global.ghostButton}
            accessibilityRole="button"
          >
            <Text style={global.ghostButtonText}>Kembali</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 3. Izin diberikan -> tampilkan CameraView
  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <CameraView style={{ flex: 1 }} facing={facing} />
      <View style={{ padding: 16, gap: 10 }}>
        <Pressable
          onPress={() =>
            setFacing((prev) => (prev === "back" ? "front" : "back"))
          }
          style={global.primaryButton}
          accessibilityRole="button"
        >
          <Text style={global.primaryButtonText}>
            Ganti Kamera ({facing === "back" ? "Belakang" : "Depan"})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.back()}
          style={global.ghostButton}
          accessibilityRole="button"
        >
          <Text style={global.ghostButtonText}>Kembali</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
```

---

## Template D — Sensor Real-Time (`expo-sensors`) + Haptics (`expo-haptics`)

> Pastikan file Service & Hook dari **05-device-access-service-hook.md (Bagian B)** sudah dibuat terlebih dahulu (`src/services/sensorService.ts` dan `src/hooks/useDeviceSensor.ts`).

```tsx
/**
 * @file Layar demo Accelerometer (expo-sensors) dan haptic feedback (expo-haptics).
 * @layer App / Screens
 */

import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import { useDeviceSensor } from "@/hooks/useDeviceSensor";
import { useAppStyles } from "@/styles";

/** Layar sensor real-time dengan cleanup otomatis dan tombol uji getar. */
export default function SensorScreen() {
  const { global, component } = useAppStyles();
  const { isAvailable, data } = useDeviceSensor(200);

  async function handleHaptic() {
    await Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    );
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent}>
        <Header title="Tes Sensor" subtitle="Accelerometer & Haptics" />

        <View style={[component.card, { marginBottom: 16 }]}>
          <Text style={component.sectionLabel}>
            Status Sensor:{" "}
            {isAvailable === null
              ? "Memeriksa..."
              : isAvailable
              ? "Tersedia"
              : "Tidak tersedia"}
          </Text>

          <Text style={[component.bodyText, { marginTop: 8 }]}>
            X: {data.x.toFixed(3)}
          </Text>
          <Text style={component.bodyText}>Y: {data.y.toFixed(3)}</Text>
          <Text style={component.bodyText}>Z: {data.z.toFixed(3)}</Text>
        </View>

        <Pressable
          onPress={handleHaptic}
          style={[global.primaryButton, { marginBottom: 12 }]}
          accessibilityRole="button"
        >
          <Text style={global.primaryButtonText}>Uji Getar (Haptic)</Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          style={global.ghostButton}
          accessibilityRole="button"
        >
          <Text style={global.ghostButtonText}>Kembali</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
```

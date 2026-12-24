# 08 — Template Layar Notifikasi Lokal (`src/app/<nama>.tsx`)

Gunakan template ini bersama **07-notification-local-service.md** dan **04-routing-dan-tombol.md**.

---

## Template A — Layar Notifikasi Terjadwal Harian (Paket 1)

```tsx
/**
 * @file Layar pengaturan notifikasi pengingat harian dengan persistensi status.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import {
  loadDailyReminderPref,
  setDailyReminder,
} from "@/services/m6NotificationService";
import { useAppStyles } from "@/styles";

/** Layar pengingat harian terjadwal dengan switch aktif/nonaktif tersimpan. */
export default function DailyReminderScreen() {
  const { global, component } = useAppStyles();
  const [enabled, setEnabled] = useState(false);
  const [hourText, setHourText] = useState("07");
  const [minuteText, setMinuteText] = useState("00");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    void loadDailyReminderPref().then((pref) => {
      setEnabled(pref.enabled);
      setHourText(String(pref.hour).padStart(2, "0"));
      setMinuteText(String(pref.minute).padStart(2, "0"));
    });
  }, []);

  async function handleApply(nextEnabled: boolean) {
    if (isSaving) return;
    const hour = Number(hourText);
    const minute = Number(minuteText);

    if (
      !Number.isInteger(hour) ||
      hour < 0 ||
      hour > 23 ||
      !Number.isInteger(minute) ||
      minute < 0 ||
      minute > 59
    ) {
      Alert.alert("Jam tidak valid", "Masukkan jam 0–23 dan menit 0–59.");
      return;
    }

    setIsSaving(true);
    try {
      const ok = await setDailyReminder(
        { enabled: nextEnabled, hour, minute },
        "/(tabs)"
      );
      if (!ok) {
        Alert.alert("Izin Ditolak", "Aktifkan izin notifikasi terlebih dahulu.");
        return;
      }
      setEnabled(nextEnabled);
      Alert.alert(
        "Tersimpan",
        nextEnabled
          ? `Pengingat harian aktif pukul ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}.`
          : "Pengingat harian dinonaktifkan."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent}>
        <Header title="Pengingat Harian" subtitle="Notifikasi terjadwal lokal" />

        <View style={[component.card, { marginBottom: 16, gap: 12 }]}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={component.sectionLabel}>Aktifkan Pengingat</Text>
            <Switch
              value={enabled}
              disabled={isSaving}
              onValueChange={(val) => void handleApply(val)}
            />
          </View>

          <Text style={component.bodyText}>Jam (00–23)</Text>
          <TextInput
            value={hourText}
            onChangeText={setHourText}
            keyboardType="number-pad"
            maxLength={2}
            style={global.input}
          />

          <Text style={component.bodyText}>Menit (00–59)</Text>
          <TextInput
            value={minuteText}
            onChangeText={setMinuteText}
            keyboardType="number-pad"
            maxLength={2}
            style={global.input}
          />

          <Pressable
            onPress={() => void handleApply(enabled)}
            disabled={isSaving}
            style={global.primaryButton}
            accessibilityRole="button"
          >
            <Text style={global.primaryButtonText}>Simpan Waktu</Text>
          </Pressable>
        </View>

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

## Template B — Layar Notifikasi Berbasis Kondisi Data (Paket 2)

```tsx
/**
 * @file Layar notifikasi otomatis berbasis kondisi data aplikasi (target dzikir harian).
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import { syncConditionNotification } from "@/services/m6NotificationService";
import { useAppStyles } from "@/styles";

/** Layar pemantau kondisi data: notifikasi muncul saat target belum tercapai dan hilang saat tercapai. */
export default function ConditionNotificationScreen() {
  const { global, component } = useAppStyles();

  // Contoh kondisi data — bisa dihubungkan ke context/hook data proyek (mis. jumlah dzikir vs target)
  const target = 33;
  const [count, setCount] = useState(0);
  const isRemaining = count < target;

  useEffect(() => {
    void syncConditionNotification(
      isRemaining,
      "Target Dzikir Belum Tercapai",
      `Tersisa ${target - count} bacaan lagi untuk mencapai target ${target}.`,
      "/counting"
    );
  }, [isRemaining, count]);

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent}>
        <Header
          title="Notifikasi Kondisi Data"
          subtitle="Muncul otomatis saat kondisi terpenuhi"
        />

        <View style={[component.card, { marginBottom: 16, gap: 8 }]}>
          <Text style={component.sectionLabel}>
            Progres: {count} / {target}
          </Text>
          <Text style={component.bodyText}>
            Status Notifikasi:{" "}
            {isRemaining
              ? "Aktif (target belum tercapai)"
              : "Hilang otomatis (target tercapai)"}
          </Text>
        </View>

        <Pressable
          onPress={() => setCount((c) => Math.min(target, c + 11))}
          style={[global.primaryButton, { marginBottom: 12 }]}
          accessibilityRole="button"
        >
          <Text style={global.primaryButtonText}>Tambah Progres (+11)</Text>
        </Pressable>

        <Pressable
          onPress={() => setCount(0)}
          style={[global.ghostButton, { marginBottom: 12 }]}
          accessibilityRole="button"
        >
          <Text style={global.ghostButtonText}>Reset Progres</Text>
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

## Template C — Layar Notifikasi Status Aktif (Paket 3)

```tsx
/**
 * @file Layar notifikasi status aktif yang tampil selama sesi berjalan dan hilang saat berakhir.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import {
  hideActiveStatusNotification,
  showActiveStatusNotification,
} from "@/services/m6NotificationService";
import { useAppStyles } from "@/styles";

/** Layar kontrol sesi aktif dengan notifikasi ongoing otomatis. */
export default function ActiveStatusNotificationScreen() {
  const { global, component } = useAppStyles();
  const [isSessionActive, setIsSessionActive] = useState(false);

  async function handleStartSession() {
    const ok = await showActiveStatusNotification(
      "Sesi Dzikir Sedang Aktif",
      "Ketuk notifikasi ini untuk kembali ke halaman hitung dzikir.",
      "/counting"
    );
    if (!ok) {
      Alert.alert("Izin Ditolak", "Aktifkan izin notifikasi terlebih dahulu.");
      return;
    }
    setIsSessionActive(true);
  }

  async function handleEndSession() {
    await hideActiveStatusNotification();
    setIsSessionActive(false);
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent}>
        <Header
          title="Notifikasi Status Aktif"
          subtitle="Tampil saat sesi aktif, hilang saat berakhir"
        />

        <View style={[component.card, { marginBottom: 16 }]}>
          <Text style={component.sectionLabel}>
            Status Sesi: {isSessionActive ? "SEDANG AKTIF" : "TIDAK AKTIF"}
          </Text>
        </View>

        <Pressable
          onPress={() =>
            void (isSessionActive ? handleEndSession() : handleStartSession())
          }
          style={[global.primaryButton, { marginBottom: 12 }]}
          accessibilityRole="button"
        >
          <Text style={global.primaryButtonText}>
            {isSessionActive ? "Akhiri Sesi" : "Mulai Sesi"}
          </Text>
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

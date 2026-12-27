/**
 * @file Layar Pustaka dzikir dan doa bawaan serta buatan pengguna.
 * @layer App / Screens
 */

import { router, type Href } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/components/ui/Button";
import { Group, Row } from "@/components/ui/Group";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { DHIKR_LIST } from "@/data/dhikr";
import { DOA_LIST } from "@/data/doa";
import { useCustomContent } from "@/context/CustomContentContext";
import { useAppStyles } from "@/styles";

/** Menampilkan pustaka dzikir/doa dan pintu masuk ke form konten buatan sendiri. */
export default function Pustaka() {
  const { global, component } = useAppStyles();
  const { customItems } = useCustomContent();
  const mine = customItems.filter((item) => !item.archived);

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Pustaka" subtitle="Pilih dzikir atau doa" onBack={() => router.back()} />

        <Text style={component.sectionTitle}>Dzikir bawaan</Text>
        <Group>
          {DHIKR_LIST.map((item, index) => (
            <Row
              key={item.id}
              title={item.name}
              subtitle={item.description}
              onPress={() => router.push(`/dzikir/${item.id}` as Href)}
              divider={index < DHIKR_LIST.length - 1}
            />
          ))}
        </Group>

        <View style={component.formGap} />
        <Text style={component.sectionTitle}>Doa bawaan</Text>
        <Group>
          {DOA_LIST.map((item, index) => (
            <Row
              key={item.id}
              title={item.name}
              subtitle={item.description}
              onPress={() => router.push(`/dzikir/${item.id}` as Href)}
              divider={index < DOA_LIST.length - 1}
            />
          ))}
        </Group>

        <View style={component.formGap} />
        <Text style={component.sectionTitle}>Buatan saya</Text>
        {mine.length === 0 ? (
          <Group>
            <Row title="Belum ada konten" subtitle="Buat dzikir atau doa sendiri untuk perangkat ini." />
          </Group>
        ) : (
          <Group>
            {mine.map((item, index) => (
              <Row
                key={item.id}
                title={item.name}
                subtitle={item.description}
                onPress={() => router.push(`/dzikir/${item.id}` as Href)}
                divider={index < mine.length - 1}
              />
            ))}
          </Group>
        )}

        <View style={component.formGap} />
        <Button
          label="Buat dzikir atau doa"
          onPress={() => router.push("/pustaka/form" as Href)}
          variant="secondary"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

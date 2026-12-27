/**
 * @file Daftar chip dzikir berbahasa Arab yang dapat digeser, otomatis terpusat, dan diakhiri tautan "Semua".
 * @layer Components / Home
 */

import { router, type Href } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { spacing } from "@/constants";
import { useAppStyles } from "@/styles";
import type { Dhikr } from "@/types/dhikr";

const CHIP_WIDTH = 168;
const CHIP_HEIGHT = 104;
const CHIP_LENGTH = CHIP_WIDTH + spacing.md;

interface DhikrChipListProps {
  items: readonly Dhikr[];
  selectedId: string;
  onSelect: (dhikr: Dhikr) => void;
}

/** Menampilkan pilihan dzikir cepat dalam FlatList horizontal dengan getItemLayout. */
export default function DhikrChipList({ items, selectedId, onSelect }: DhikrChipListProps) {
  const { component } = useAppStyles();
  const reducedMotion = useReducedMotion();
  const listRef = useRef<FlatList<Dhikr>>(null);
  const [listWidth, setListWidth] = useState(0);

  useEffect(() => {
    const index = items.findIndex((item) => item.id === selectedId);
    if (index < 0 || listWidth === 0) return;
    const offset = Math.max(
      0,
      index * CHIP_LENGTH - (listWidth - CHIP_WIDTH) / 2,
    );
    listRef.current?.scrollToOffset({ offset, animated: !reducedMotion });
  }, [selectedId, items, listWidth, reducedMotion]);

  function handleAll() {
    router.push("/pustaka" as Href);
  }

  return (
    <View
      style={component.chipList}
      onLayout={(event) => setListWidth(event.nativeEvent.layout.width)}
    >
      <FlatList
        ref={listRef}
        data={items}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        getItemLayout={(_, index) => ({
          length: CHIP_LENGTH,
          offset: CHIP_LENGTH * index,
          index,
        })}
        contentContainerStyle={{ gap: spacing.md, paddingHorizontal: spacing.xs }}
        renderItem={({ item }) => {
          const active = item.id === selectedId;
          return (
            <Pressable
              onPress={() => onSelect(item)}
              style={[
                component.chip,
                { width: CHIP_WIDTH, height: CHIP_HEIGHT },
                active && component.chipActive,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Pilih ${item.name}`}
              accessibilityState={{ selected: active }}
            >
              <Text
                style={component.chipArabic}
                maxFontSizeMultiplier={1.3}
                numberOfLines={2}
              >
                {item.arabic}
              </Text>
            </Pressable>
          );
        }}
        ListFooterComponent={
          <Pressable
            onPress={handleAll}
            style={[component.chip, component.chipAll, { height: CHIP_HEIGHT }]}
            accessibilityRole="button"
            accessibilityLabel="Lihat semua dzikir dan doa"
          >
            <Text style={component.chipAllLabel} maxFontSizeMultiplier={1.3}>
              Semua
            </Text>
          </Pressable>
        }
      />
    </View>
  );
}

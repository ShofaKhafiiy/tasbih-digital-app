/**
 * @file Bilah navigasi dok lima tab utama dengan ikon outline/filled dan area sentuh minimal 48dp.
 * @layer Components / Navigation
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { spacing } from "@/constants";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";

type IconName = keyof typeof Ionicons.glyphMap;

const TAB_META: Record<
  string,
  { label: string; icon: IconName; activeIcon: IconName }
> = {
  index: { label: "Tasbih", icon: "ellipse-outline", activeIcon: "ellipse" },
  salat: { label: "Salat", icon: "sunny-outline", activeIcon: "sunny" },
  qibla: { label: "Kiblat", icon: "compass-outline", activeIcon: "compass" },
  history: { label: "Riwayat", icon: "time-outline", activeIcon: "time" },
  settings: {
    label: "Setelan",
    icon: "settings-outline",
    activeIcon: "settings",
  },
};

/** Merender tab bar dok untuk Tasbih, Salat, Kiblat, Riwayat, dan Setelan. */
export default function FloatingTabBar({
  emitter,
  state,
  descriptors,
  navigateToTab,
}: BottomTabBarProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        component.tabBarWrap,
        {
          paddingBottom: Math.max(insets.bottom, spacing.sm),
          pointerEvents: "box-none",
        },
      ]}
    >
      <View style={component.tabBar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = TAB_META[route.name] ?? {
            label: descriptors[route.key]?.options.title ?? route.name,
            icon: "ellipse-outline" as IconName,
            activeIcon: "ellipse" as IconName,
          };

          function handlePress() {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          }

          return (
            <Pressable
              key={route.key}
              onPress={handlePress}
              onLongPress={() =>
                emitter.emit({
                  type: "tabLongPress",
                  target: route.key,
                })
              }
              accessibilityRole="tab"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={meta.label}
              style={component.tabItem}
            >
              <Ionicons
                name={focused ? meta.activeIcon : meta.icon}
                size={spacing.xxxl}
                color={focused ? colors.primary : colors.muted}
              />
              <Text
                style={[component.tabLabel, focused && component.tabLabelActive]}
                maxFontSizeMultiplier={1.3}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

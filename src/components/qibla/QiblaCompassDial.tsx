/**
 * @file Komponen visual dial kompas Kiblat dengan jarum penunjuk yang berputar dan indikator sejajar.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { QiblaState } from "@/types";

/** Properti komponen dial kompas Kiblat. */
export interface QiblaCompassDialProps {
  qibla: QiblaState;
}

/**
 * Menampilkan dial kompas, jarum arah Kiblat yang berotasi, sudut derajat,
 * serta fallback ramah apabila sensor magnetometer tidak tersedia.
 *
 * @param props - Status kompas dan arah Kiblat dari `useQiblaCompass`.
 * @returns Elemen JSX dial kompas Kiblat.
 */
export default function QiblaCompassDial({
  qibla,
}: QiblaCompassDialProps): React.JSX.Element {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  const bearingLabel =
    qibla.qiblaBearingDeg !== null
      ? `${Math.round(qibla.qiblaBearingDeg)}°`
      : "-";
  const headingLabel = `${Math.round(qibla.headingDeg)}°`;
  const relativeLabel =
    qibla.qiblaBearingDeg !== null
      ? `${Math.round(qibla.relativeQiblaDeg)}°`
      : "-";

  const statusText =
    qibla.qiblaBearingDeg === null
      ? "Menunggu koordinat GPS"
      : qibla.isAligned
        ? "Sejajar Arah Kiblat"
        : "Putar perangkat menuju panah Kiblat";

  if (!qibla.isSensorAvailable) {
    return (
      <View style={component.qiblaDialCard} accessibilityRole="summary">
        <View style={component.qiblaFallbackBox}>
          <Ionicons
            name="compass-outline"
            size={36}
            color={colors.inkSoft}
          />
          <Text style={component.qiblaFallbackText}>
            {qibla.errorMessage ??
              "Sensor kompas (magnetometer) tidak tersedia pada perangkat ini."}
          </Text>
        </View>
        <View style={component.qiblaMetricsRow}>
          <View style={component.qiblaMetricBox}>
            <Text style={component.qiblaMetricLabel}>Arah Kiblat</Text>
            <Text style={component.qiblaMetricValue}>{bearingLabel}</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      style={component.qiblaDialCard}
      accessibilityRole="summary"
      accessibilityLabel={`Kompas Kiblat. ${statusText}. Arah kompas ${headingLabel}, arah Kiblat ${bearingLabel}.`}
    >
      <View style={component.qiblaDialContainer}>
        <View
          style={[
            component.qiblaDialRing,
            qibla.isAligned && component.qiblaDialRingAligned,
          ]}
        >
          <View
            style={[
              component.qiblaCardinalLayer,
              { transform: [{ rotate: `${-qibla.headingDeg}deg` }] },
            ]}
          >
            <View style={component.qiblaCardinalNorth}>
              <Text style={component.qiblaCardinalLabel}>U</Text>
            </View>
            <View style={component.qiblaCardinalEast}>
              <Text style={component.qiblaCardinalLabel}>T</Text>
            </View>
            <View style={component.qiblaCardinalSouth}>
              <Text style={component.qiblaCardinalLabel}>S</Text>
            </View>
            <View style={component.qiblaCardinalWest}>
              <Text style={component.qiblaCardinalLabel}>B</Text>
            </View>
          </View>

          <View
            style={[
              component.qiblaNeedleWrapper,
              { transform: [{ rotate: `${qibla.relativeQiblaDeg}deg` }] },
            ]}
          >
            <View
              style={[
                component.qiblaNeedleTip,
                qibla.isAligned && component.qiblaNeedleTipAligned,
              ]}
            >
              <Ionicons
                name="navigate"
                size={18}
                color={colors.onPrimary}
              />
            </View>
            <View style={component.qiblaNeedleShaft} />
          </View>

          <View style={component.qiblaCenterDot} />
        </View>
      </View>

      <View
        style={[
          component.qiblaAlignedBadge,
          qibla.isAligned && component.qiblaAlignedBadgeActive,
        ]}
        accessibilityLiveRegion="polite"
      >
        <Ionicons
          name={
            qibla.isAligned
              ? "checkmark-circle"
              : qibla.qiblaBearingDeg === null
                ? "time-outline"
                : "compass-outline"
          }
          size={18}
          color={qibla.isAligned ? colors.onPrimary : colors.inkSoft}
        />
        <Text
          style={[
            component.qiblaAlignedBadgeText,
            qibla.isAligned && component.qiblaAlignedBadgeTextActive,
          ]}
        >
          {statusText}
        </Text>
      </View>

      <View style={component.qiblaMetricsRow}>
        <View style={component.qiblaMetricBox}>
          <Text style={component.qiblaMetricLabel}>Kompas</Text>
          <Text style={component.qiblaMetricValue}>{headingLabel}</Text>
        </View>
        <View style={component.qiblaMetricBox}>
          <Text style={component.qiblaMetricLabel}>Kiblat</Text>
          <Text style={component.qiblaMetricValue}>{bearingLabel}</Text>
        </View>
        <View style={component.qiblaMetricBox}>
          <Text style={component.qiblaMetricLabel}>Relatif</Text>
          <Text style={component.qiblaMetricValue}>{relativeLabel}</Text>
        </View>
      </View>
    </View>
  );
}

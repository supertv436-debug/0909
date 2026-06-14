import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

interface Props {
  countdown: number;
  total?: number;
}

export function CountdownRing({ countdown, total = 10 }: Props) {
  const colors = useColors();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.15,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.sequence([
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    if (countdown <= 3 && countdown > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else if (countdown > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [countdown]);

  const urgencyColor =
    countdown <= 3
      ? colors.destructive
      : countdown <= 6
        ? colors.imperialRed
        : colors.gold;

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.ring,
          {
            borderColor: urgencyColor,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glow,
            {
              backgroundColor: urgencyColor,
              opacity: glowAnim,
            },
          ]}
        />
        <Text style={[styles.number, { color: urgencyColor }]}>
          {countdown}
        </Text>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          СЕКУНД
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center" },
  ring: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 80,
  },
  number: {
    fontSize: 64,
    fontFamily: "Inter_700Bold",
    lineHeight: 70,
  },
  label: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
    marginTop: -4,
  },
});

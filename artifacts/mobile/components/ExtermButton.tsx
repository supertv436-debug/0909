import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

interface Props {
  onPress: () => void;
  disabled?: boolean;
  issueCount: number;
}

export function ExtermButton({ onPress, disabled, issueCount }: Props) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.96,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 200,
        friction: 10,
      }),
      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.4],
  });

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={({ pressed }) => [
          styles.button,
          {
            borderColor: disabled ? colors.mutedForeground : colors.imperialRed,
            backgroundColor: disabled
              ? colors.secondary
              : colors.bloodRed,
            opacity: disabled ? 0.4 : pressed ? 0.9 : 1,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glow,
            { backgroundColor: colors.imperialRed, opacity: glowOpacity },
          ]}
        />
        <Text style={[styles.latin, { color: colors.gold }]}>
          ✠ EXTERMINATUS ✠
        </Text>
        <Text style={[styles.main, { color: colors.parchment }]}>
          ЭКЗЕРМИНАТУС
        </Text>
        {issueCount > 0 && (
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>
            УНИЧТОЖИТЬ {issueCount} {issueCount === 1 ? "ЗАДАЧУ" : "ЗАДАЧ"}
          </Text>
        )}
        {issueCount === 0 && (
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>
            НЕТ ЦЕЛЕЙ ДЛЯ УНИЧТОЖЕНИЯ
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: "100%" },
  button: {
    borderWidth: 2,
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: "center",
    gap: 4,
    position: "relative",
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  latin: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
  },
  main: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  sub: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    letterSpacing: 2,
    marginTop: 2,
  },
});

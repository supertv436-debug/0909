import React from "react";
import { StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  children: React.ReactNode;
  style?: object;
}

export function ImperialBorder({ children, style }: Props) {
  const colors = useColors();

  return (
    <View style={[styles.outer, { borderColor: colors.gold }, style]}>
      <View style={[styles.cornerTL, { borderColor: colors.gold }]} />
      <View style={[styles.cornerTR, { borderColor: colors.gold }]} />
      <View style={[styles.cornerBL, { borderColor: colors.gold }]} />
      <View style={[styles.cornerBR, { borderColor: colors.gold }]} />
      {children}
    </View>
  );
}

const CORNER = 18;
const THICKNESS = 2;

const styles = StyleSheet.create({
  outer: {
    borderWidth: THICKNESS,
    position: "relative",
    padding: 16,
  },
  cornerTL: {
    position: "absolute",
    top: -1,
    left: -1,
    width: CORNER,
    height: CORNER,
    borderTopWidth: THICKNESS + 1,
    borderLeftWidth: THICKNESS + 1,
    borderColor: "transparent",
  },
  cornerTR: {
    position: "absolute",
    top: -1,
    right: -1,
    width: CORNER,
    height: CORNER,
    borderTopWidth: THICKNESS + 1,
    borderRightWidth: THICKNESS + 1,
    borderColor: "transparent",
  },
  cornerBL: {
    position: "absolute",
    bottom: -1,
    left: -1,
    width: CORNER,
    height: CORNER,
    borderBottomWidth: THICKNESS + 1,
    borderLeftWidth: THICKNESS + 1,
    borderColor: "transparent",
  },
  cornerBR: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: CORNER,
    height: CORNER,
    borderBottomWidth: THICKNESS + 1,
    borderRightWidth: THICKNESS + 1,
    borderColor: "transparent",
  },
});

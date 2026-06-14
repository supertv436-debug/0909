import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  onAdd: (text: string) => void;
}

export function AddTargetInput({ onAdd }: Props) {
  const colors = useColors();
  const [value, setValue] = useState("");
  const inputRef = useRef<TextInput>(null);

  const handleAdd = () => {
    if (!value.trim()) return;
    onAdd(value.trim());
    setValue("");
    inputRef.current?.focus();
  };

  return (
    <View style={styles.row}>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={setValue}
        onSubmitEditing={handleAdd}
        returnKeyType="done"
        placeholder="Добавить цель..."
        placeholderTextColor={colors.mutedForeground}
        autoComplete="off"
        autoCorrect={false}
        autoCapitalize="none"
        importantForAutofill="no"
        style={[
          styles.input,
          {
            color: colors.parchment,
            borderColor: colors.border,
            backgroundColor: colors.smoke,
          },
        ]}
      />
      <Pressable
        onPress={handleAdd}
        style={[
          styles.btn,
          {
            backgroundColor: value.trim()
              ? colors.bloodRed
              : colors.secondary,
            borderColor: value.trim() ? colors.imperialRed : colors.border,
          },
        ]}
      >
        <Feather
          name="plus"
          size={20}
          color={value.trim() ? colors.parchment : colors.mutedForeground}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  btn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});

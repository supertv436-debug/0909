import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGithub } from "@/context/GithubContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { githubRepo, setGithubRepo, importIssues, importing, targets } =
    useGithub();

  const [repoInput, setRepoInput] = useState(githubRepo);
  const [saved, setSaved] = useState(false);
  const [importResult, setImportResult] = useState<{
    added: number;
    error: string | null;
  } | null>(null);

  const handleSave = async () => {
    await setGithubRepo(repoInput.trim());
    setSaved(true);
    setImportResult(null);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleImport = async () => {
    await setGithubRepo(repoInput.trim());
    const result = await importIssues();
    setImportResult(result);
  };

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad =
    Platform.OS === "web" ? 34 : insets.bottom + 8;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 12, paddingBottom: bottomPad + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Feather name="arrow-left" size={20} color={colors.gold} />
          </Pressable>
          <Text style={[styles.title, { color: colors.imperialRed }]}>
            НАСТРОЙКИ
          </Text>
          <View style={{ width: 20 }} />
        </View>

        <View style={styles.divider}>
          <View style={[styles.divLine, { backgroundColor: colors.gold }]} />
          <Text style={[styles.divGlyph, { color: colors.gold }]}>✠</Text>
          <View style={[styles.divLine, { backgroundColor: colors.gold }]} />
        </View>

        {/* GitHub Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>
            GITHUB РЕПОЗИТОРИЙ
          </Text>
          <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>
            Укажи репозиторий чтобы импортировать его открытые задачи как цели
          </Text>

          <TextInput
            value={repoInput}
            onChangeText={(v) => {
              setRepoInput(v);
              setSaved(false);
              setImportResult(null);
            }}
            placeholder="owner/repo или полный URL"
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

          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            Пример: supertv436-debug/0909
          </Text>

          <View style={styles.btnRow}>
            <Pressable
              onPress={handleSave}
              style={[
                styles.btn,
                { borderColor: colors.darkGold, backgroundColor: colors.smoke },
              ]}
            >
              {saved ? (
                <Feather name="check" size={14} color={colors.gold} />
              ) : (
                <Feather name="save" size={14} color={colors.gold} />
              )}
              <Text style={[styles.btnText, { color: colors.gold }]}>
                {saved ? "СОХРАНЕНО" : "СОХРАНИТЬ"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleImport}
              disabled={importing || !repoInput.trim()}
              style={[
                styles.btn,
                styles.btnPrimary,
                {
                  borderColor:
                    !repoInput.trim() ? colors.border : colors.imperialRed,
                  backgroundColor:
                    !repoInput.trim() ? colors.secondary : colors.bloodRed,
                  opacity: !repoInput.trim() ? 0.5 : 1,
                },
              ]}
            >
              {importing ? (
                <ActivityIndicator size="small" color={colors.parchment} />
              ) : (
                <Feather name="download" size={14} color={colors.parchment} />
              )}
              <Text style={[styles.btnText, { color: colors.parchment }]}>
                ИМПОРТ ЗАДАЧ
              </Text>
            </Pressable>
          </View>

          {importResult !== null && (
            <View
              style={[
                styles.resultBox,
                {
                  borderColor: importResult.error
                    ? colors.imperialRed
                    : colors.gold,
                  backgroundColor: colors.smoke,
                },
              ]}
            >
              {importResult.error ? (
                <>
                  <Feather name="alert-circle" size={16} color={colors.imperialRed} />
                  <Text style={[styles.resultText, { color: colors.imperialRed }]}>
                    {importResult.error}
                  </Text>
                </>
              ) : importResult.added === 0 ? (
                <>
                  <Feather name="info" size={16} color={colors.gold} />
                  <Text style={[styles.resultText, { color: colors.gold }]}>
                    Нет новых задач для импорта
                  </Text>
                </>
              ) : (
                <>
                  <Feather name="check-circle" size={16} color={colors.gold} />
                  <Text style={[styles.resultText, { color: colors.gold }]}>
                    Импортировано {importResult.added} задач
                  </Text>
                </>
              )}
            </View>
          )}
        </View>

        {/* Targets summary */}
        <View style={styles.divider}>
          <View style={[styles.divLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.divGlyph, { color: colors.border }]}>✠</Text>
          <View style={[styles.divLine, { backgroundColor: colors.border }]} />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>
            ТЕКУЩИЕ ЦЕЛИ
          </Text>
          <View
            style={[
              styles.countBox,
              { borderColor: colors.border, backgroundColor: colors.smoke },
            ]}
          >
            <Text style={[styles.countNum, { color: colors.imperialRed }]}>
              {targets.length}
            </Text>
            <Text style={[styles.countLabel, { color: colors.mutedForeground }]}>
              {targets.length === 1 ? "ЦЕЛЬ ОЖИДАЕТ УНИЧТОЖЕНИЯ" : "ЦЕЛЕЙ ОЖИДАЮТ УНИЧТОЖЕНИЯ"}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { borderColor: colors.gold, backgroundColor: colors.smoke },
          ]}
        >
          <Feather name="arrow-left" size={14} color={colors.gold} />
          <Text style={[styles.backBtnText, { color: colors.gold }]}>
            ВЕРНУТЬСЯ К ЭКЗЕРМИНАТУСУ
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 20 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: { padding: 4 },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
    textAlign: "center",
  },

  divider: { flexDirection: "row", alignItems: "center", gap: 8 },
  divLine: { flex: 1, height: 1 },
  divGlyph: { fontSize: 14 },

  section: { gap: 12 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 3,
  },
  sectionDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },

  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  hint: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: -6,
  },

  btnRow: { flexDirection: "row", gap: 10 },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    paddingVertical: 10,
  },
  btnPrimary: {},
  btnText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
  },

  resultBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    padding: 12,
  },
  resultText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },

  countBox: {
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 6,
  },
  countNum: { fontSize: 48, fontFamily: "Inter_700Bold", lineHeight: 54 },
  countLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    textAlign: "center",
  },

  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    paddingVertical: 12,
  },
  backBtnText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 2 },
});

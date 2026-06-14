import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CountdownRing } from "@/components/CountdownRing";
import { ExtermButton } from "@/components/ExtermButton";
import { ImperialBorder } from "@/components/ImperialBorder";
import { RepoStats } from "@/components/RepoStats";
import { useGithub } from "@/context/GithubContext";
import { useColors } from "@/hooks/useColors";

export default function MainScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    repoInfo,
    issues,
    loading,
    error,
    extermStatus,
    fetchRepo,
    startExterminatus,
    cancelExterminatus,
    resetExterminatus,
  } = useGithub();

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;
  const doneAnim = useRef(new Animated.Value(0)).current;

  const openIssues = issues.filter((i) => i.state === "open");

  useEffect(() => {
    if (extermStatus.phase === "executing") {
      const shakeLoop = () => {
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 4, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -4, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
        ]).start(({ finished }) => { if (finished) shakeLoop(); });
      };
      shakeLoop();

      Animated.timing(overlayAnim, { toValue: 0.35, duration: 500, useNativeDriver: true }).start();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else {
      shakeAnim.stopAnimation();
      Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }).start();
      Animated.timing(overlayAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start();
    }

    if (extermStatus.phase === "done") {
      Animated.timing(doneAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      doneAnim.setValue(0);
    }
  }, [extermStatus.phase]);

  const topPad =
    Platform.OS === "web"
      ? Math.max(insets.top, 67)
      : insets.top;

  const bottomPad =
    Platform.OS === "web"
      ? 34
      : insets.bottom + 8;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.bloodOverlay,
          { backgroundColor: colors.bloodRed, opacity: overlayAnim },
        ]}
      />

      <Animated.View
        style={[styles.content, { transform: [{ translateX: shakeAnim }] }]}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: topPad + 12, paddingBottom: bottomPad + 16 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={[styles.headerAquilaTop, { color: colors.gold }]}>
              — ИМПЕРАТОРСКАЯ ДИРЕКТИВА —
            </Text>
            <Text style={[styles.headerTitle, { color: colors.imperialRed }]}>
              EXTERMINATUS
            </Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              ПРОТОКОЛ ПОЛНОГО УНИЧТОЖЕНИЯ
            </Text>
          </View>

          <View style={styles.divider}>
            <View style={[styles.divLine, { backgroundColor: colors.gold }]} />
            <Text style={[styles.divGlyph, { color: colors.gold }]}>✠</Text>
            <View style={[styles.divLine, { backgroundColor: colors.gold }]} />
          </View>

          {loading && (
            <View style={styles.center}>
              <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
                ПОЛУЧЕНИЕ РАЗВЕДДАННЫХ...
              </Text>
            </View>
          )}

          {error && !loading && (
            <ImperialBorder style={{ borderColor: colors.imperialRed }}>
              <Text style={[styles.errorText, { color: colors.imperialRed }]}>
                СВЯЗЬ НАРУШЕНА
              </Text>
              <Text style={[styles.errorSub, { color: colors.mutedForeground }]}>
                {error}
              </Text>
              <Pressable onPress={fetchRepo} style={styles.retryBtn}>
                <Feather name="refresh-cw" size={14} color={colors.gold} />
                <Text style={[styles.retryText, { color: colors.gold }]}>
                  ВОССТАНОВИТЬ СВЯЗЬ
                </Text>
              </Pressable>
            </ImperialBorder>
          )}

          {repoInfo && !loading && extermStatus.phase === "idle" && (
            <>
              <ImperialBorder style={{ borderColor: colors.gold }}>
                <RepoStats repo={repoInfo} issueCount={openIssues.length} />
              </ImperialBorder>

              <View style={styles.spacer} />

              {openIssues.length > 0 && (
                <View style={styles.issueList}>
                  <Text style={[styles.issueHeader, { color: colors.mutedForeground }]}>
                    ЦЕЛИ ДЛЯ УНИЧТОЖЕНИЯ
                  </Text>
                  {openIssues.slice(0, 6).map((issue) => (
                    <View
                      key={issue.id}
                      style={[styles.issueRow, { borderColor: colors.border }]}
                    >
                      <View style={[styles.issueDot, { backgroundColor: colors.imperialRed }]} />
                      <Text
                        style={[styles.issueTitle, { color: colors.parchment }]}
                        numberOfLines={1}
                      >
                        #{issue.number} {issue.title}
                      </Text>
                    </View>
                  ))}
                  {openIssues.length > 6 && (
                    <Text style={[styles.moreText, { color: colors.mutedForeground }]}>
                      +{openIssues.length - 6} ЕЩЁ...
                    </Text>
                  )}
                </View>
              )}

              {openIssues.length === 0 && (
                <View style={styles.center}>
                  <Feather name="check-circle" size={40} color={colors.mutedForeground} />
                  <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
                    ПЛАНЕТА ЧИСТА
                  </Text>
                  <Text style={[styles.statusSub, { color: colors.mutedForeground }]}>
                    Открытых задач нет
                  </Text>
                </View>
              )}

              <View style={styles.spacer} />

              <ExtermButton
                onPress={startExterminatus}
                disabled={openIssues.length === 0}
                issueCount={openIssues.length}
              />

              <View style={[styles.warningBox, { borderColor: colors.bloodRed }]}>
                <Text style={[styles.warningText, { color: colors.bloodRed }]}>
                  ⚠ ВНИМАНИЕ: ДЕЙСТВИЕ НЕОБРАТИМО ⚠
                </Text>
                <Text style={[styles.warningSub, { color: colors.mutedForeground }]}>
                  Все открытые задачи будут закрыты именем Императора
                </Text>
              </View>
            </>
          )}

          {extermStatus.phase === "countdown" && (
            <View style={styles.center}>
              <Text style={[styles.phaseTitle, { color: colors.imperialRed }]}>
                ИНИЦИАЦИЯ ЭКЗЕРМИНАТУСА
              </Text>
              <Text style={[styles.phaseSub, { color: colors.mutedForeground }]}>
                ДО ОРБИТАЛЬНОЙ БОМБАРДИРОВКИ
              </Text>
              <View style={styles.countdownContainer}>
                <CountdownRing countdown={extermStatus.countdown} />
              </View>
              <Text style={[styles.flavorText, { color: colors.mutedForeground }]}>
                "Нет прощения. Нет пощады.{"\n"}Только уничтожение."
              </Text>
              <Pressable
                onPress={cancelExterminatus}
                style={[styles.cancelBtn, { borderColor: colors.mutedForeground }]}
              >
                <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
                  ОТМЕНИТЬ ПРИКАЗ
                </Text>
              </Pressable>
            </View>
          )}

          {extermStatus.phase === "executing" && (
            <View style={styles.center}>
              <Text style={[styles.phaseTitle, { color: colors.destructive }]}>
                ЭКЗЕРМИНАТУС АКТИВИРОВАН
              </Text>
              <View style={styles.progressContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      backgroundColor: colors.border,
                    },
                  ]}
                >
                  <Animated.View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: colors.imperialRed,
                        width: extermStatus.totalCount > 0
                          ? `${(extermStatus.closedCount / extermStatus.totalCount) * 100}%`
                          : "0%",
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.progressText, { color: colors.parchment }]}>
                  {extermStatus.closedCount} / {extermStatus.totalCount} УНИЧТОЖЕНО
                </Text>
              </View>
              <Text style={[styles.flavorText, { color: colors.mutedForeground }]}>
                "Планета горит...{"\n"}Во имя Бога-Императора!"
              </Text>
            </View>
          )}

          {extermStatus.phase === "done" && (
            <Animated.View style={[styles.center, { opacity: doneAnim }]}>
              <Text style={[styles.doneTitle, { color: colors.gold }]}>
                ✠ ЭКЗЕРМИНАТУС ВЫПОЛНЕН ✠
              </Text>
              <Text style={[styles.doneCount, { color: colors.imperialRed }]}>
                {extermStatus.closedCount}
              </Text>
              <Text style={[styles.doneSub, { color: colors.mutedForeground }]}>
                ЗАДАЧ УНИЧТОЖЕНО
              </Text>
              <Text style={[styles.flavorText, { color: colors.mutedForeground }]}>
                "Планета очищена.{"\n"}Да святится Его имя."
              </Text>
              <Pressable
                onPress={resetExterminatus}
                style={[styles.resetBtn, { borderColor: colors.gold, backgroundColor: colors.smoke }]}
              >
                <Feather name="refresh-cw" size={14} color={colors.gold} />
                <Text style={[styles.resetText, { color: colors.gold }]}>
                  НОВЫЙ ПРИКАЗ
                </Text>
              </Pressable>
            </Animated.View>
          )}

          <Pressable onPress={fetchRepo} style={styles.refreshRow}>
            <Feather name="refresh-cw" size={12} color={colors.mutedForeground} />
            <Text style={[styles.refreshText, { color: colors.mutedForeground }]}>
              ОБНОВИТЬ РАЗВЕДДАННЫЕ
            </Text>
          </Pressable>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bloodOverlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 10,
  },
  content: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    gap: 20,
    alignItems: "stretch",
  },
  header: { alignItems: "center", gap: 4, paddingHorizontal: 4 },
  headerAquilaTop: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    textAlign: "center",
  },
  headerTitle: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
    textAlign: "center",
  },
  headerSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    letterSpacing: 4,
  },
  divider: { flexDirection: "row", alignItems: "center", gap: 8 },
  divLine: { flex: 1, height: 1 },
  divGlyph: { fontSize: 16 },
  center: { alignItems: "center", gap: 16, paddingVertical: 8 },
  statusText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
  },
  statusSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  errorText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
    textAlign: "center",
  },
  errorSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 4,
  },
  retryBtn: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 },
  retryText: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 2 },
  spacer: { height: 4 },
  issueList: { gap: 8 },
  issueHeader: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
    marginBottom: 4,
  },
  issueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  issueDot: { width: 6, height: 6, borderRadius: 3 },
  issueTitle: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  moreText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 4,
  },
  warningBox: {
    borderWidth: 1,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  warningText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  warningSub: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  phaseTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    letterSpacing: 3,
    textAlign: "center",
  },
  phaseSub: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
  },
  countdownContainer: { paddingVertical: 16 },
  flavorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    fontStyle: "italic",
    lineHeight: 20,
  },
  cancelBtn: {
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 24,
    marginTop: 8,
  },
  cancelText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
  },
  progressContainer: { width: "100%", gap: 10, alignItems: "center" },
  progressBar: {
    width: "100%",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 3 },
  progressText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  doneTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: 3,
    textAlign: "center",
  },
  doneCount: {
    fontSize: 72,
    fontFamily: "Inter_700Bold",
    lineHeight: 80,
  },
  doneSub: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 24,
    marginTop: 8,
  },
  resetText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
  },
  refreshRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 8,
  },
  refreshText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    letterSpacing: 2,
  },
});

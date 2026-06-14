import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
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
import { AddTargetInput } from "@/components/AddTargetInput";
import { CountdownRing } from "@/components/CountdownRing";
import { ExtermButton } from "@/components/ExtermButton";
import { useGithub } from "@/context/GithubContext";
import { useColors } from "@/hooks/useColors";

export default function MainScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    targets,
    addTarget,
    removeTarget,
    extermStatus,
    startExterminatus,
    cancelExterminatus,
    resetExterminatus,
  } = useGithub();

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;
  const doneAnim = useRef(new Animated.Value(0)).current;
  const shakeRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (extermStatus.phase === "executing") {
      const shakeLoop = () => {
        const anim = Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 7, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -7, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 5, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -5, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]);
        shakeRef.current = anim;
        anim.start(({ finished }) => { if (finished) shakeLoop(); });
      };
      shakeLoop();
      Animated.timing(overlayAnim, { toValue: 0.4, duration: 400, useNativeDriver: true }).start();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else {
      shakeRef.current?.stop();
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

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 8;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.bloodOverlay, { backgroundColor: colors.bloodRed, opacity: overlayAnim }]}
      />

      <Animated.View style={[styles.content, { transform: [{ translateX: shakeAnim }] }]}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: topPad + 12, paddingBottom: bottomPad + 16 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* HEADER */}
          <View style={styles.header}>
            <Pressable
              onPress={() => router.push("/settings")}
              style={styles.settingsBtn}
              hitSlop={12}
            >
              <Feather name="settings" size={18} color={colors.gold} />
            </Pressable>
            <View style={styles.headerCenter}>
              <Text style={[styles.headerTop, { color: colors.gold }]}>
                — ИМПЕРАТОРСКАЯ ДИРЕКТИВА —
              </Text>
              <Text style={[styles.headerTitle, { color: colors.imperialRed }]}>
                EXTERMINATUS
              </Text>
              <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
                ПРОТОКОЛ ПОЛНОГО УНИЧТОЖЕНИЯ
              </Text>
            </View>
          </View>

          {/* DIVIDER */}
          <View style={styles.divider}>
            <View style={[styles.divLine, { backgroundColor: colors.gold }]} />
            <Text style={[styles.divGlyph, { color: colors.gold }]}>✠</Text>
            <View style={[styles.divLine, { backgroundColor: colors.gold }]} />
          </View>

          {/* IDLE: add targets + button */}
          {extermStatus.phase === "idle" && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                ДОБАВИТЬ ЦЕЛЬ
              </Text>
              <AddTargetInput onAdd={addTarget} />

              {targets.length > 0 && (
                <>
                  <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                    ЦЕЛИ ДЛЯ УНИЧТОЖЕНИЯ — {targets.length}
                  </Text>
                  <View style={[styles.targetList, { borderColor: colors.border }]}>
                    {targets.map((t, i) => (
                      <View
                        key={i}
                        style={[
                          styles.targetRow,
                          { borderBottomColor: colors.border },
                          i === targets.length - 1 && { borderBottomWidth: 0 },
                        ]}
                      >
                        <View style={[styles.targetDot, { backgroundColor: colors.imperialRed }]} />
                        <Text style={[styles.targetText, { color: colors.parchment }]} numberOfLines={2}>
                          {t}
                        </Text>
                        <Pressable onPress={() => removeTarget(i)} hitSlop={10}>
                          <Feather name="x" size={16} color={colors.mutedForeground} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {targets.length === 0 && (
                <View style={styles.emptyBox}>
                  <Feather name="crosshair" size={36} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    НЕТ ЦЕЛЕЙ
                  </Text>
                  <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                    Добавь хотя бы одну цель выше
                  </Text>
                </View>
              )}

              <ExtermButton
                onPress={startExterminatus}
                disabled={targets.length === 0}
                issueCount={targets.length}
              />

              {targets.length > 0 && (
                <View style={[styles.warningBox, { borderColor: colors.bloodRed }]}>
                  <Text style={[styles.warningText, { color: colors.bloodRed }]}>
                    ⚠ ВНИМАНИЕ: ДЕЙСТВИЕ НЕОБРАТИМО ⚠
                  </Text>
                  <Text style={[styles.warningSub, { color: colors.mutedForeground }]}>
                    Все цели будут уничтожены именем Императора
                  </Text>
                </View>
              )}
            </>
          )}

          {/* COUNTDOWN */}
          {extermStatus.phase === "countdown" && (
            <View style={styles.center}>
              <Text style={[styles.phaseTitle, { color: colors.imperialRed }]}>
                ИНИЦИАЦИЯ ЭКЗЕРМИНАТУСА
              </Text>
              <Text style={[styles.phaseSub, { color: colors.mutedForeground }]}>
                ДО ОРБИТАЛЬНОЙ БОМБАРДИРОВКИ
              </Text>
              <View style={styles.countdownWrap}>
                <CountdownRing countdown={extermStatus.countdown} />
              </View>
              <Text style={[styles.targetCount, { color: colors.gold }]}>
                {extermStatus.totalCount}{" "}
                {extermStatus.totalCount === 1 ? "ЦЕЛЬ" : "ЦЕЛЕЙ"}
              </Text>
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

          {/* EXECUTING */}
          {extermStatus.phase === "executing" && (
            <View style={styles.center}>
              <Text style={[styles.phaseTitle, { color: colors.destructive }]}>
                ЭКЗЕРМИНАТУС АКТИВИРОВАН
              </Text>
              <View style={[styles.progressWrap, { backgroundColor: colors.border }]}>
                <View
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
              <Text style={[styles.flavorText, { color: colors.mutedForeground }]}>
                "Планета горит...{"\n"}Во имя Бога-Императора!"
              </Text>
            </View>
          )}

          {/* DONE */}
          {extermStatus.phase === "done" && (
            <Animated.View style={[styles.center, { opacity: doneAnim }]}>
              <Text style={[styles.doneTitle, { color: colors.gold }]}>
                ✠ ЭКЗЕРМИНАТУС ВЫПОЛНЕН ✠
              </Text>
              <Text style={[styles.doneCount, { color: colors.imperialRed }]}>
                {extermStatus.closedCount}
              </Text>
              <Text style={[styles.doneSub, { color: colors.mutedForeground }]}>
                {extermStatus.closedCount === 1 ? "ЦЕЛЬ УНИЧТОЖЕНА" : "ЦЕЛЕЙ УНИЧТОЖЕНО"}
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
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bloodOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },
  content: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 16, alignItems: "stretch" },

  header: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: 4 },
  settingsBtn: { paddingTop: 4, width: 28 },
  headerCenter: { flex: 1, alignItems: "center", gap: 4 },
  headerTop: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2, textAlign: "center" },
  headerTitle: { fontSize: 36, fontFamily: "Inter_700Bold", letterSpacing: 4, textAlign: "center" },
  headerSub: { fontSize: 10, fontFamily: "Inter_400Regular", letterSpacing: 3, textAlign: "center" },

  divider: { flexDirection: "row", alignItems: "center", gap: 8 },
  divLine: { flex: 1, height: 1 },
  divGlyph: { fontSize: 16 },

  sectionLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
    marginBottom: -4,
  },

  targetList: { borderWidth: 1 },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
  targetDot: { width: 6, height: 6, borderRadius: 3, flexShrink: 0 },
  targetText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },

  emptyBox: { alignItems: "center", gap: 10, paddingVertical: 24 },
  emptyText: { fontSize: 13, fontFamily: "Inter_600SemiBold", letterSpacing: 3 },
  emptySub: { fontSize: 12, fontFamily: "Inter_400Regular" },

  warningBox: { borderWidth: 1, padding: 12, alignItems: "center", gap: 4 },
  warningText: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 2 },
  warningSub: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center" },

  center: { alignItems: "center", gap: 16, paddingVertical: 16 },
  phaseTitle: { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: 3, textAlign: "center" },
  phaseSub: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 3 },
  countdownWrap: { paddingVertical: 12 },
  targetCount: { fontSize: 16, fontFamily: "Inter_700Bold", letterSpacing: 3 },
  flavorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    fontStyle: "italic",
    lineHeight: 20,
  },
  cancelBtn: { borderWidth: 1, paddingVertical: 10, paddingHorizontal: 24, marginTop: 4 },
  cancelText: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 2 },

  progressWrap: { width: "100%", height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  progressText: { fontSize: 14, fontFamily: "Inter_700Bold", letterSpacing: 2 },

  doneTitle: { fontSize: 18, fontFamily: "Inter_700Bold", letterSpacing: 3, textAlign: "center" },
  doneCount: { fontSize: 72, fontFamily: "Inter_700Bold", lineHeight: 80 },
  doneSub: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 3 },

  resetBtn: {
    flexDirection: "row", alignItems: "center", gap: 8,
    borderWidth: 1, paddingVertical: 10, paddingHorizontal: 24, marginTop: 8,
  },
  resetText: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 2 },
});

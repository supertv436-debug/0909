import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { RepoInfo } from "@/context/GithubContext";

interface Props {
  repo: RepoInfo;
  issueCount: number;
}

export function RepoStats({ repo, issueCount }: Props) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <Text style={[styles.repoName, { color: colors.gold }]}>
        {repo.full_name}
      </Text>
      {repo.description ? (
        <Text style={[styles.desc, { color: colors.mutedForeground }]}>
          {repo.description}
        </Text>
      ) : null}

      <View style={styles.row}>
        <StatItem
          icon="alert-circle"
          value={issueCount}
          label="ОТКРЫТЫХ ЗАДАЧ"
          color={issueCount > 0 ? colors.imperialRed : colors.mutedForeground}
          colors={colors}
        />
        <StatItem
          icon="star"
          value={repo.stargazers_count}
          label="ЗВЁЗД"
          color={colors.gold}
          colors={colors}
        />
        <StatItem
          icon="git-branch"
          value={repo.forks_count}
          label="ФОРКОВ"
          color={colors.mutedForeground}
          colors={colors}
        />
      </View>
    </View>
  );
}

function StatItem({
  icon,
  value,
  label,
  color,
  colors,
}: {
  icon: keyof typeof Feather.glyphMap;
  value: number;
  label: string;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.stat}>
      <Feather name={icon} size={16} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: 8 },
  repoName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  desc: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  row: { flexDirection: "row", gap: 24, marginTop: 8 },
  stat: { alignItems: "center", gap: 4 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 1 },
});

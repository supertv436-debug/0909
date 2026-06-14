import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const TARGETS_KEY = "exterminatus_targets";
const REPO_KEY = "exterminatus_repo";
const GITHUB_API = "https://api.github.com";

export interface ExtermStatus {
  phase: "idle" | "countdown" | "executing" | "done" | "error";
  countdown: number;
  closedCount: number;
  totalCount: number;
  errorMessage: string | null;
}

interface GithubContextType {
  targets: string[];
  addTarget: (text: string) => void;
  removeTarget: (index: number) => void;
  extermStatus: ExtermStatus;
  startExterminatus: () => void;
  cancelExterminatus: () => void;
  resetExterminatus: () => void;
  githubRepo: string;
  setGithubRepo: (repo: string) => Promise<void>;
  importIssues: () => Promise<{ added: number; error: string | null }>;
  importing: boolean;
}

const GithubContext = createContext<GithubContextType | null>(null);

const DEFAULT_EXTERM: ExtermStatus = {
  phase: "idle",
  countdown: 10,
  closedCount: 0,
  totalCount: 0,
  errorMessage: null,
};

export function GithubProvider({ children }: { children: React.ReactNode }) {
  const token = process.env.EXPO_PUBLIC_GITHUB_TOKEN ?? null;
  const [targets, setTargets] = useState<string[]>([]);
  const [githubRepo, setGithubRepoState] = useState<string>("");
  const [importing, setImporting] = useState(false);
  const [extermStatus, setExtermStatus] = useState<ExtermStatus>(DEFAULT_EXTERM);
  const [countdownInterval, setCountdownInterval] =
    useState<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(TARGETS_KEY),
      AsyncStorage.getItem(REPO_KEY),
    ]).then(([targetsVal, repoVal]) => {
      if (targetsVal) {
        try { setTargets(JSON.parse(targetsVal)); } catch { /* ignore */ }
      }
      if (repoVal) setGithubRepoState(repoVal);
    });
  }, []);

  const saveTargets = useCallback((list: string[]) => {
    setTargets(list);
    AsyncStorage.setItem(TARGETS_KEY, JSON.stringify(list));
  }, []);

  const addTarget = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      saveTargets([...targets, trimmed]);
    },
    [targets, saveTargets]
  );

  const removeTarget = useCallback(
    (index: number) => {
      saveTargets(targets.filter((_, i) => i !== index));
    },
    [targets, saveTargets]
  );

  const setGithubRepo = useCallback(async (repo: string) => {
    setGithubRepoState(repo);
    await AsyncStorage.setItem(REPO_KEY, repo);
  }, []);

  const importIssues = useCallback(async (): Promise<{ added: number; error: string | null }> => {
    const trimmed = githubRepo.trim().replace(/^https?:\/\/github\.com\//, "");
    if (!trimmed || !trimmed.includes("/")) {
      return { added: 0, error: "Укажи репозиторий в формате owner/repo" };
    }
    if (!token) {
      return { added: 0, error: "GitHub токен не настроен" };
    }

    setImporting(true);
    try {
      const res = await fetch(
        `${GITHUB_API}/repos/${trimmed}/issues?state=open&per_page=100`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
          },
        }
      );

      if (!res.ok) {
        const msg = res.status === 404
          ? "Репозиторий не найден"
          : res.status === 401
            ? "Нет доступа. Проверь токен"
            : `Ошибка ${res.status}`;
        return { added: 0, error: msg };
      }

      const issues = await res.json();
      const filtered = issues
        .filter((i: { pull_request?: unknown }) => !i.pull_request)
        .map((i: { number: number; title: string }) => `#${i.number} ${i.title}`);

      if (filtered.length === 0) {
        return { added: 0, error: null };
      }

      const existing = new Set(targets);
      const newItems = filtered.filter((t: string) => !existing.has(t));
      saveTargets([...targets, ...newItems]);
      return { added: newItems.length, error: null };
    } catch {
      return { added: 0, error: "Ошибка сети" };
    } finally {
      setImporting(false);
    }
  }, [githubRepo, token, targets, saveTargets]);

  const executeExterminatus = useCallback(async (total: number) => {
    setExtermStatus((prev) => ({
      ...prev,
      phase: "executing",
      totalCount: total,
      closedCount: 0,
    }));

    for (let i = 0; i < total; i++) {
      await new Promise((r) => setTimeout(r, 300));
      setExtermStatus((prev) => ({ ...prev, closedCount: i + 1 }));
    }

    saveTargets([]);
    setExtermStatus((prev) => ({ ...prev, phase: "done", closedCount: total }));
  }, [saveTargets]);

  const startExterminatus = useCallback(() => {
    const total = targets.length;
    if (total === 0) return;

    setExtermStatus({
      phase: "countdown",
      countdown: 10,
      closedCount: 0,
      totalCount: total,
      errorMessage: null,
    });

    let count = 10;
    const interval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(interval);
        setCountdownInterval(null);
        setExtermStatus((prev) => ({ ...prev, countdown: 0 }));
        executeExterminatus(total);
      } else {
        setExtermStatus((prev) => ({ ...prev, countdown: count }));
      }
    }, 1000);

    setCountdownInterval(interval);
  }, [targets, executeExterminatus]);

  const cancelExterminatus = useCallback(() => {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      setCountdownInterval(null);
    }
    setExtermStatus(DEFAULT_EXTERM);
  }, [countdownInterval]);

  const resetExterminatus = useCallback(() => {
    setExtermStatus(DEFAULT_EXTERM);
  }, []);

  return (
    <GithubContext.Provider
      value={{
        targets,
        addTarget,
        removeTarget,
        extermStatus,
        startExterminatus,
        cancelExterminatus,
        resetExterminatus,
        githubRepo,
        setGithubRepo,
        importIssues,
        importing,
      }}
    >
      {children}
    </GithubContext.Provider>
  );
}

export function useGithub() {
  const ctx = useContext(GithubContext);
  if (!ctx) throw new Error("useGithub must be used inside GithubProvider");
  return ctx;
}

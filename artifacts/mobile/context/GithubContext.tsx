import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const TARGETS_KEY = "exterminatus_targets";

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
  const [targets, setTargets] = useState<string[]>([]);
  const [extermStatus, setExtermStatus] =
    useState<ExtermStatus>(DEFAULT_EXTERM);
  const [countdownInterval, setCountdownInterval] =
    useState<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(TARGETS_KEY).then((val) => {
      if (val) {
        try {
          setTargets(JSON.parse(val));
        } catch {
          setTargets([]);
        }
      }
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

  const executeExterminatus = useCallback(
    async (total: number) => {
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
      setExtermStatus((prev) => ({
        ...prev,
        phase: "done",
        closedCount: total,
      }));
    },
    [saveTargets]
  );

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

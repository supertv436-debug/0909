import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const REPO_OWNER = "supertv436-debug";
const REPO_NAME = "0909";
const GITHUB_API = "https://api.github.com";

export interface RepoInfo {
  name: string;
  full_name: string;
  description: string | null;
  open_issues_count: number;
  stargazers_count: number;
  forks_count: number;
  private: boolean;
}

export interface Issue {
  id: number;
  number: number;
  title: string;
  state: string;
}

export interface ExtermStatus {
  phase: "idle" | "countdown" | "executing" | "done" | "error";
  countdown: number;
  closedCount: number;
  totalCount: number;
  errorMessage: string | null;
}

interface GithubContextType {
  token: string | null;
  repoInfo: RepoInfo | null;
  issues: Issue[];
  loading: boolean;
  error: string | null;
  extermStatus: ExtermStatus;
  fetchRepo: () => Promise<void>;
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
  const token = process.env.EXPO_PUBLIC_GITHUB_TOKEN ?? null;
  const [repoInfo, setRepoInfo] = useState<RepoInfo | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extermStatus, setExtermStatus] =
    useState<ExtermStatus>(DEFAULT_EXTERM);
  const [countdownInterval, setCountdownInterval] =
    useState<ReturnType<typeof setInterval> | null>(null);

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const fetchRepo = useCallback(async () => {
    if (!token) {
      setError("GitHub token not configured");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [repoRes, issuesRes] = await Promise.all([
        fetch(`${GITHUB_API}/repos/${REPO_OWNER}/${REPO_NAME}`, { headers }),
        fetch(
          `${GITHUB_API}/repos/${REPO_OWNER}/${REPO_NAME}/issues?state=open&per_page=100`,
          { headers }
        ),
      ]);

      if (!repoRes.ok) {
        throw new Error(`Repository error: ${repoRes.status}`);
      }

      const repoData = await repoRes.json();
      setRepoInfo(repoData);

      if (issuesRes.ok) {
        const issuesData = await issuesRes.json();
        const filtered = issuesData.filter(
          (i: Issue & { pull_request?: unknown }) => !i.pull_request
        );
        setIssues(filtered);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to fetch repository");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRepo();
  }, [fetchRepo]);

  const executeExterminatus = useCallback(async () => {
    if (!token) return;

    const openIssues = issues.filter((i) => i.state === "open");
    setExtermStatus((prev) => ({
      ...prev,
      phase: "executing",
      totalCount: openIssues.length,
      closedCount: 0,
    }));

    let closed = 0;
    for (const issue of openIssues) {
      try {
        await fetch(
          `${GITHUB_API}/repos/${REPO_OWNER}/${REPO_NAME}/issues/${issue.number}`,
          {
            method: "PATCH",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({
              state: "closed",
              state_reason: "not_planned",
            }),
          }
        );
        closed++;
        setExtermStatus((prev) => ({ ...prev, closedCount: closed }));
        await new Promise((r) => setTimeout(r, 200));
      } catch {
        // continue with next
      }
    }

    setExtermStatus((prev) => ({
      ...prev,
      phase: "done",
      closedCount: closed,
    }));
    await fetchRepo();
  }, [issues, token, fetchRepo]);

  const startExterminatus = useCallback(() => {
    setExtermStatus({
      phase: "countdown",
      countdown: 10,
      closedCount: 0,
      totalCount: issues.filter((i) => i.state === "open").length,
      errorMessage: null,
    });

    let count = 10;
    const interval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(interval);
        setCountdownInterval(null);
        setExtermStatus((prev) => ({ ...prev, countdown: 0 }));
        executeExterminatus();
      } else {
        setExtermStatus((prev) => ({ ...prev, countdown: count }));
      }
    }, 1000);

    setCountdownInterval(interval);
  }, [issues, executeExterminatus]);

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
        token,
        repoInfo,
        issues,
        loading,
        error,
        extermStatus,
        fetchRepo,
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

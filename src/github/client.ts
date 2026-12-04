import type { IssueRef } from "./parseIssueUrl.js";

export interface Issue {
  title: string;
  state: string;
  url: string;
  author: string;
  labels: string[];
  assignees: string[];
  comments: number;
  updatedAt: string;
  isPullRequest: boolean;
  body: string;
}

export class GitHubError extends Error {}

interface RawIssue {
  title: string;
  state: string;
  html_url: string;
  user?: { login: string } | null;
  labels?: Array<string | { name?: string }>;
  assignees?: Array<{ login: string }>;
  comments: number;
  updated_at: string;
  pull_request?: unknown;
  body?: string | null;
}

export async function fetchIssue(
  ref: IssueRef,
  token: string | undefined = process.env.GITHUB_TOKEN,
): Promise<Issue> {
  const url = `https://api.github.com/repos/${ref.owner}/${ref.repo}/issues/${ref.number}`;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "swishh",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(url, { headers });
  } catch {
    throw new GitHubError("Could not reach GitHub. Check your internet connection.");
  }

  if (res.status === 404) {
    throw new GitHubError("Issue not found. It may not exist, or the repo is private.");
  }
  if (res.status === 403 || res.status === 429) {
    throw new GitHubError("GitHub rate limit reached. Set GITHUB_TOKEN to get a higher limit.");
  }
  if (!res.ok) {
    throw new GitHubError(`GitHub returned an error (HTTP ${res.status}).`);
  }

  const raw = (await res.json()) as RawIssue;
  return {
    title: raw.title,
    state: raw.state,
    url: raw.html_url,
    author: raw.user?.login ?? "unknown",
    labels: (raw.labels ?? []).map((l) => (typeof l === "string" ? l : (l.name ?? ""))).filter(Boolean),
    assignees: (raw.assignees ?? []).map((a) => a.login),
    comments: raw.comments,
    updatedAt: raw.updated_at,
    isPullRequest: raw.pull_request !== undefined,
    body: raw.body ?? "",
  };
}
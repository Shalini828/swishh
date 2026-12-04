import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchIssue, GitHubError } from "../src/github/client.js";

const ref = { owner: "octocat", repo: "hello-world", number: 42 };

function mockFetch(status: number, body: unknown = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchIssue", () => {
  it("maps the GitHub response", async () => {
    mockFetch(200, {
      title: "Fix typo",
      state: "open",
      html_url: "https://github.com/octocat/hello-world/issues/42",
      user: { login: "alice" },
      labels: [{ name: "good first issue" }, "docs"],
      assignees: [{ login: "bob" }],
      comments: 3,
      updated_at: "2026-12-01T10:00:00Z",
      body: "Details",
    });
    const issue = await fetchIssue(ref, "");
    expect(issue.title).toBe("Fix typo");
    expect(issue.labels).toEqual(["good first issue", "docs"]);
    expect(issue.assignees).toEqual(["bob"]);
    expect(issue.isPullRequest).toBe(false);
  });

  it("flags pull requests", async () => {
    mockFetch(200, {
      title: "A PR",
      state: "open",
      html_url: "x",
      comments: 0,
      updated_at: "2026-12-01T10:00:00Z",
      pull_request: {},
    });
    expect((await fetchIssue(ref, "")).isPullRequest).toBe(true);
  });

  it("throws a friendly error on 404", async () => {
    mockFetch(404);
    await expect(fetchIssue(ref, "")).rejects.toThrow(GitHubError);
  });
});
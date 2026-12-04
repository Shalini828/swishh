import { describe, it, expect } from "vitest";
import { parseIssueUrl } from "../src/github/parseIssueUrl.js";

describe("parseIssueUrl", () => {
  it("parses a normal issue URL", () => {
    expect(parseIssueUrl("https://github.com/octocat/hello-world/issues/42")).toEqual({
      owner: "octocat",
      repo: "hello-world",
      number: 42,
    });
  });

  it("accepts a trailing slash and a fragment", () => {
    expect(parseIssueUrl("https://github.com/octocat/hello-world/issues/42/")?.number).toBe(42);
    expect(parseIssueUrl("https://github.com/octocat/hello-world/issues/42#issuecomment-1")?.number).toBe(42);
  });

  it("rejects things that are not issue URLs", () => {
    expect(parseIssueUrl("https://github.com/octocat/hello-world")).toBeNull();
    expect(parseIssueUrl("hello")).toBeNull();
  });
});
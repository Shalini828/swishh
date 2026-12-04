import { Command } from "commander";
import { parseIssueUrl } from "./github/parseIssueUrl.js";
import { fetchIssue, GitHubError } from "./github/client.js";

const program = new Command();

program
  .name("swishh")
  .description("Know if an issue is free, where to change, and what reviewers expect.")
  .version("0.0.1");

program
  .command("plan")
  .argument("<issue-url>", "GitHub issue URL")
  .description("Build a contribution brief for a GitHub issue")
  .action(async (issueUrl: string) => {
    const ref = parseIssueUrl(issueUrl);
    if (!ref) {
      console.error("That doesn't look like a GitHub issue URL.");
      console.error("Example: https://github.com/owner/repo/issues/123");
      process.exitCode = 1;
      return;
    }

    try {
      const issue = await fetchIssue(ref);
      const labels = issue.labels.length ? issue.labels.join(", ") : "none";
      const assignees = issue.assignees.length
        ? issue.assignees.map((a) => `@${a}`).join(", ")
        : "nobody";

      console.log(`# ${ref.owner}/${ref.repo}#${ref.number}: ${issue.title}`);
      console.log(`State:        ${issue.state}`);
      console.log(`Labels:       ${labels}`);
      console.log(`Assigned to:  ${assignees}`);
      console.log(`Comments:     ${issue.comments}`);
      console.log(`Last updated: ${issue.updatedAt.slice(0, 10)}`);
      if (issue.isPullRequest) {
        console.log("Note: this link is a pull request, not an issue.");
      }
    } catch (err) {
      if (err instanceof GitHubError) {
        console.error(err.message);
        process.exitCode = 1;
        return;
      }
      throw err;
    }
  });

await program.parseAsync();
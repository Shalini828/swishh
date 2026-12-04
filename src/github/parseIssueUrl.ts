export interface IssueRef {
  owner: string;
  repo: string;
  number: number;
}

export function parseIssueUrl(input: string): IssueRef | null {
  const match = input
    .trim()
    .match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/issues\/(\d+)\/?(?:[?#].*)?$/);
  if (!match) return null;
  return { owner: match[1], repo: match[2], number: Number(match[3]) };
}
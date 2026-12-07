import type { CommitValidation, VersionImpact } from './types.js';

export interface SemVer {
  major: number;
  minor: number;
  patch: number;
}

export function parseSemVer(version: string): SemVer {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-.+)?(?:\+.+)?$/.exec(version.trim());
  if (!match) throw new Error(`Invalid semantic version: ${version}`);
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) };
}

export function calculateNextVersion(currentVersion: string, commits: CommitValidation[]): string {
  const current = parseSemVer(currentVersion);
  const impacts = commits.filter((commit) => commit.valid).map((commit) => commit.impact);

  if (impacts.includes('major')) return `${current.major + 1}.0.0`;
  if (impacts.includes('minor')) return `${current.major}.${current.minor + 1}.0`;
  if (impacts.includes('patch')) return `${current.major}.${current.minor}.${current.patch + 1}`;
  return currentVersion.replace(/^v/, '');
}

export function highestImpact(impacts: VersionImpact[]): VersionImpact {
  if (impacts.includes('major')) return 'major';
  if (impacts.includes('minor')) return 'minor';
  if (impacts.includes('patch')) return 'patch';
  return 'none';
}

import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import type { GovernancePolicy } from './types.js';

export const defaultPolicy: GovernancePolicy = {
  mode: 'advisory',
  protectedBranches: ['main', 'master'],
  allowedBranchPrefixes: ['feature/', 'bugfix/', 'hotfix/', 'release/'],
  commitTypes: ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'ci', 'perf'],
  requireBreakingChangeMarker: false,
  chorePatchRelease: true,
  mergeStrategy: 'squash',
};

export function loadPolicy(cwd = process.cwd(), filename = '.gitgovernance.yml'): GovernancePolicy {
  const file = path.join(cwd, filename);
  if (!fs.existsSync(file)) return { ...defaultPolicy };
  const loaded = YAML.parse(fs.readFileSync(file, 'utf8')) as Partial<GovernancePolicy>;
  return { ...defaultPolicy, ...loaded };
}

export function savePolicy(cwd = process.cwd(), policy: GovernancePolicy = defaultPolicy): void {
  fs.writeFileSync(path.join(cwd, '.gitgovernance.yml'), YAML.stringify(policy), 'utf8');
}

import { validateCommit } from './commit.js';
import { validateBranch } from './branch.js';
import type { GovernancePolicy, ValidationSummary } from './types.js';

export function validateChange(
  messages: string[],
  branch: string,
  policy: GovernancePolicy,
): ValidationSummary {
  const commits = messages.map((message) => validateCommit(message, policy));
  const branchResult = validateBranch(branch, policy);
  const errors = [
    ...commits.flatMap((commit) => commit.errors),
    ...branchResult.errors,
  ];

  return {
    valid: errors.length === 0,
    mode: policy.mode,
    commit: commits,
    branch: branchResult,
    errors,
  };
}

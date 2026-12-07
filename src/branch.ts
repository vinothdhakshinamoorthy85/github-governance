import type { BranchValidation, GovernancePolicy } from './types.js';

export function validateBranch(branch: string, policy: GovernancePolicy): BranchValidation {
  const normalized = branch.trim().replace(/^refs\/heads\//, '');

  if (policy.protectedBranches.includes(normalized)) {
    return { valid: true, errors: [] };
  }

  const validPrefix = policy.allowedBranchPrefixes.some((prefix) => {
    const pattern = prefix.endsWith('/') ? prefix : `${prefix}/`;
    const suffix = normalized.slice(pattern.length);
    return normalized.startsWith(pattern) && suffix.length > 0 && !suffix.includes(' ');
  });

  if (!validPrefix) {
    return {
      valid: false,
      errors: [`Branch "${normalized}" must use an allowed prefix: ${policy.allowedBranchPrefixes.join(', ')}`],
    };
  }

  return { valid: true, errors: [] };
}

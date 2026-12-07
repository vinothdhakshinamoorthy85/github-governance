import type { CommitValidation, CommitType, GovernancePolicy } from './types.js';

export function validateCommit(message: string, policy: GovernancePolicy): CommitValidation {
  const firstLine = message.split(/\r?\n/, 1)[0].trim();
  const breakingByBody = /^BREAKING CHANGE:/m.test(message);
  const allowedTypes = policy.commitTypes.map((type) => type.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const commitPattern = new RegExp(`^(${allowedTypes.join('|')})(!)?: (.+)$`);
  const match = commitPattern.exec(firstLine);

  if (!match) {
    return {
      valid: false,
      breaking: breakingByBody,
      impact: 'none',
      errors: [
        `Commit must match: ${policy.commitTypes.join('|')}: message or type!: message`,
      ],
    };
  }

  const type = match[1] as CommitType;
  const breaking = Boolean(match[2]) || breakingByBody;
  let impact: CommitValidation['impact'] = 'patch';

  if (breaking) impact = 'major';
  else if (type === 'feat') impact = 'minor';
  else if (type === 'chore' && !policy.chorePatchRelease) impact = 'none';

  return {
    valid: true,
    type,
    breaking,
    description: match[3],
    impact,
    errors: [],
  };
}

export type PolicyMode = 'advisory' | 'strict';
export type CommitType =
  | 'feat'
  | 'fix'
  | 'refactor'
  | 'docs'
  | 'test'
  | 'chore'
  | 'ci'
  | 'perf';
export type VersionImpact = 'major' | 'minor' | 'patch' | 'none';

export interface GovernancePolicy {
  mode: PolicyMode;
  protectedBranches: string[];
  allowedBranchPrefixes: string[];
  commitTypes: CommitType[];
  requireBreakingChangeMarker: boolean;
  chorePatchRelease: boolean;
  mergeStrategy: 'squash';
}

export interface CommitValidation {
  valid: boolean;
  type?: CommitType;
  breaking: boolean;
  description?: string;
  impact: VersionImpact;
  errors: string[];
}

export interface BranchValidation {
  valid: boolean;
  errors: string[];
}

export interface ValidationSummary {
  valid: boolean;
  mode: PolicyMode;
  commit: CommitValidation[];
  branch: BranchValidation;
  errors: string[];
}

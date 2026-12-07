# GitGovernance

GitGovernance is a reusable Node.js governance package and CLI for repositories that want consistent commits, branch names, semantic versions, release notes, and GitHub release behavior.

It is intentionally focused on Git governance. It does not publish application artifacts or enforce build, test, coverage, lint, or security thresholds.

## What GitGovernance provides

- Conventional Commit validation
- Breaking-change detection for `feat!` and `BREAKING CHANGE:`
- Branch naming validation
- SemVer impact calculation
- Advisory and strict validation modes
- A local commit hook through Husky
- A GitHub Actions PR validation workflow
- Release Please integration for GitHub releases
- A predictable starting policy that repositories can override

## Pilot policy

| Area | Default behavior |
|---|---|
| Commit types | `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `ci`, `perf` |
| Commit format | `type: message` or `type!: message` |
| Breaking changes | `!` or `BREAKING CHANGE:` footer means major |
| `feat` | Minor release |
| `fix`, `refactor`, `docs`, `test`, `ci`, `perf` | Patch release |
| `chore` | Patch release by default |
| Branches | `feature/*`, `bugfix/*`, `hotfix/*`, `release/*` |
| Protected branches | `main` and `master` |
| Merge strategy | Squash merge is recommended |
| Release branch | `main` or `master` starts the release process |
| Release engine | Release Please |
| Default mode | Advisory |

## Default advisory behavior

The pilot defaults to `advisory` mode. Invalid commits or branches produce warnings, metrics, and status output, but do not stop developer or release activity.

To require policy checks, change `.gitgovernance.yml`:

```yaml
mode: strict
```

Strict mode causes the CLI to exit with a nonzero status for validation failures. Configure the generated GitHub check as a required status check if you want strict enforcement to block pull-request merging.

Policy overrides are allowed and do not require special approvals in the pilot.

## Installation

Install GitGovernance as a development dependency:

```bash
npm install --save-dev gitgovernance
```

Initialize the repository:

```bash
npx gitgovernance init
```

Initialization creates:

```text
.gitgovernance.yml
.commitlintrc.json
.github/workflows/gitgovernance.yml
.github/workflows/release-please.yml
release-please-config.json
.husky/commit-msg
```

Package installation is recommended on Node.js 20 or later.

## Commit conventions

Accepted messages:

```text
feat: add repository dashboard
fix: prevent duplicate release tags
refactor: simplify policy loading
docs: document repository onboarding
test: add branch validation cases
chore: update development dependencies
ci: add pull request workflow
perf: improve repository indexing performance
feat!: replace the legacy authentication API
```

A breaking change can also use a footer:

```text
fix: update authentication endpoint

BREAKING CHANGE: The legacy authentication endpoint has been removed.
```

`feat!` and the `BREAKING CHANGE:` footer result in a major SemVer increment.

## Branch conventions

```text
feature/dashboard
bugfix/release-tags
hotfix/security-header
release/1.5.0
release/quarterly-update
main
master
```

Branch names should use lowercase hyphen-separated words. Branch prefixes are configurable.

## Merge strategy

Squash merge is the recommended merge strategy.

When GitHub squash-merges a pull request:

- GitHub creates one commit on the base branch.
- The pull request title becomes the commit message.
- Release Please receives a clean Conventional Commit history.
- Release notes contain one clear entry per merged change.

Set the PR title using the same Conventional Commit format:

```text
feat!: replace authentication API
```

Repositories using merge commits or rebase merges can still work, but every final commit should follow the same commit convention.

## Policy configuration

Default `.gitgovernance.yml`:

```yaml
mode: advisory
protectedBranches:
  - main
  - master
allowedBranchPrefixes:
  - feature/
  - bugfix/
  - hotfix/
  - release/
commitTypes:
  - feat
  - fix
  - refactor
  - docs
  - test
  - chore
  - ci
  - perf
requireBreakingChangeMarker: false
chorePatchRelease: true
mergeStrategy: squash
```

Set `mode: strict` to change CLI validation failures to nonzero exits.

Set `chorePatchRelease: false` if `chore` commits should not generate releases.

## CLI commands

### Initialize a repository

```bash
npx gitgovernance init
```

### Validate a commit and branch

```bash
npx gitgovernance validate --branch feature/dashboard --message "feat: add dashboard"
```

### Print the active policy

```bash
npx gitgovernance policy
```

## Library API

```typescript
import {
  defaultPolicy,
  validateCommit,
  validateBranch,
  validateChange,
  calculateNextVersion,
} from 'gitgovernance';

const commit = validateCommit('feat: add dashboard', defaultPolicy);
const branch = validateBranch('feature/dashboard', defaultPolicy);
const summary = validateChange(
  ['feat: add dashboard'],
  'feature/dashboard',
  defaultPolicy,
);

const nextVersion = calculateNextVersion('1.2.3', [commit]);
console.log(nextVersion); // 1.3.0
```

## GitHub Actions integration

The PR workflow runs on pull request open, edit, synchronize, and reopen events.

It validates:

- The pull request title under squash merge
- The source branch name
- The active `.gitgovernance.yml` policy

It does not currently validate build success, tests, coverage, lint, security scans, or artifacts.

## GitHub setup

1. Push the initialization files.
2. Enable pull requests to target `main` or `master`.
3. Enable squash merge and disable merge commits/rebase merge if strict merge consistency is required.
4. Add `GitGovernance / Validate governance policy` as a required status check for strict repositories.
5. Merge an initial conventional commit into `main` or `master`.
6. Allow Release Please to open a release PR.
7. Merge the Release Please PR to create a tag and GitHub Release.

No personal access token is required for this pilot. GitHub Actions uses `GITHUB_TOKEN` and the permissions declared in the workflows.

## Release management

GitGovernance uses Google Release Please.

Release Please is recommended for the pilot because it:

- Maintains a release pull request
- Generates release notes from Conventional Commits
- Calculates SemVer changes
- Updates Node.js package versions
- Creates GitHub tags and releases
- Keeps release activity reviewable

Semantic-release is also suitable, but it is more immediate and publishing-focused. It is unnecessary while artifact publishing is outside scope.

### Release behavior

| Commit type | SemVer impact |
|---|---|
| `feat!` / breaking change | Major |
| `feat` | Minor |
| `fix` | Patch |
| `refactor` | Patch |
| `docs` | Patch |
| `test` | Patch |
| `ci` | Patch |
| `perf` | Patch |
| `chore` | Patch by default |

### Release flow

```text
feature/bugfix/hotfix branch
        |
        | Pull request
        v
main or master
        |
        v
Release Please analyzes commits
        |
        v
Release PR updates version and changelog
        |
        v
Merge release PR
        |
        v
Tag and GitHub Release are created
```

Only merges to `main` or `master` trigger release analysis.

## Local commit enforcement

GitGovernance creates a Husky commit hook. The hook calls the CLI before accepting a commit.

Enable Husky in a consuming repository:

```bash
npm install --save-dev husky
npx husky init
```

The initialization output is designed to be committed to the repository. Developers receive immediate feedback before pushing.

Local hooks are not security boundaries. Use GitHub Actions and branch protections to enforce policies in strict repositories.

## GitHub Pages dashboard

The pilot provides policy and validation data that can be exported to static JSON for GitHub Pages.

A future dashboard can calculate:

- Governance score
- Commit compliance percentage
- Branch compliance percentage
- Release count and frequency
- Major, minor, and patch release history
- Failed policy checks
- Advisory overrides

The dashboard should initially consume a generated metrics JSON file rather than a live database.

## Enterprise roadmap

### Phase 1: Pilot

- Reusable npm package
- Local Husky hook
- PR branch and commit checks
- Release Please
- GitHub Releases
- Static governance metrics

### Phase 2: Enterprise agent

- GitHub App onboarding for organizations
- Central policy management
- Repository compliance scorecards
- Organization dashboard
- Automated policy updates
- Audit reporting
- Override and exception audit trail
- Release analytics
- Agentic Development Tool integration

A GitHub App is preferable to PAT-based organization integration because it provides scoped permissions, expiring installation tokens, and clearer audit ownership.

## PAT and authentication

No personal access token is needed for the pilot.

GitHub Actions receives a repository-scoped `GITHUB_TOKEN` from GitHub itself. Enterprise organization onboarding can use a GitHub App instead of PAT secrets.

## Overrides

Anyone can change `.gitgovernance.yml` in the pilot. Repository override events can be recorded by a future dashboard or audit system.

For strict repositories, use:

- A protected policy file
- CODEOWNERS review for policy changes
- Required governance status checks
- A separate exception workflow

This preserves developer velocity while providing a path to stronger compliance.

## Architecture

```mermaid
flowchart LR
    Developer --> Local[Husky Commit Hook]
    Developer --> PR[Pull Request]

    Local --> Commitlint[Commit Format Validation]
    PR --> Agent[GitGovernance CLI]

    Agent --> CommitCheck[Commit and PR Title Check]
    Agent --> BranchCheck[Branch Name Check]
    Agent --> SemVer[SemVer Classification]

    CommitCheck --> Status[GitHub Status Check]
    BranchCheck --> Status

    Status -->|Advisory| Merge[Developer Merge]
    Status -->|Strict Required Check| Merge

    Merge --> Main[main or master]
    Main --> ReleasePlease[Release Please]
    ReleasePlease --> ReleasePR[Release PR]
    ReleasePR --> Tag[Git Tag]
    Tag --> GitHubRelease[GitHub Release]
    ReleasePlease --> Metrics[Governance Metrics]
```

## Development

### Install dependencies

```bash
npm install
```

### Build

```bash
npm run build
```

### Test

```bash
npm test
```

### Lint and format

```bash
npm run lint
npm run format
```

## Project structure

```text
.github/workflows/     GitHub Actions PR and release workflows
src/                   Policy engine and CLI implementation
tests/                 Unit tests
.gitgovernance.yml     Active pilot policy
.commitlintrc.json     Commitlint configuration
release-please-config.json
  Release Please changelog and release configuration
README.md              Usage and architecture documentation
```

## Limitations

- Organization-wide administration is not implemented in the pilot.
- GitHub Pages dashboard files are not included as a hosted application yet.
- Repository settings such as required checks and merge strategy must be configured manually or through a future setup agent.
- Commitlint is local guidance unless the GitHub status check is configured as required.
- No artifact publishing, build, test, lint, or security thresholds are included.

# GitGovernance workspace instructions

- This is a TypeScript Node.js npm package and CLI.
- Keep the package focused on Git governance and avoid artifact publishing.
- Preserve advisory mode as the default; strict mode must remain opt-in.
- Validate Conventional Commits, branch names, SemVer impact, and release policy.
- Use `main` and `master` as protected/default release branches.
- Recommend squash merge and validate PR titles for squash-merging repositories.
- Use Release Please for the pilot.
- Do not require personal access tokens for repository workflows.
- Allow policy overrides and maintain clear audit-friendly output.
- Use Node.js 20+, strict TypeScript, Node test runner, ESLint, and Prettier.

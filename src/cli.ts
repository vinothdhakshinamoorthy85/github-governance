#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { loadPolicy, savePolicy } from './policy.js';
import { validateChange } from './validate.js';

const [command, ...args] = process.argv.slice(2);

function printUsage(): never {
  console.log(`GitGovernance CLI

Usage:
  gitgovernance init
  gitgovernance validate --branch <name> --message <message>
  gitgovernance policy
`);
  process.exit(0);
}

function option(name: string): string | undefined {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

switch (command) {
  case 'init': {
    savePolicy();

    fs.mkdirSync(path.join(process.cwd(), '.husky'), { recursive: true });
    fs.writeFileSync(
      path.join(process.cwd(), '.husky', 'commit-msg'),
      '#!/usr/bin/env sh\n. "$(dirname -- "$0")/_/husky.sh"\nnpx --no-install gitgovernance validate --message "$(cat "$1")"\n',
      'utf8',
    );

    fs.mkdirSync(path.join(process.cwd(), '.github', 'workflows'), { recursive: true });
    console.log('GitGovernance initialized with advisory mode.');
    break;
  }
  case 'policy': {
    console.log(JSON.stringify(loadPolicy(), null, 2));
    break;
  }
  case 'validate': {
    const policy = loadPolicy();
    const result = validateChange(
      [option('--message') ?? ''],
      option('--branch') ?? 'feature/validation',
      policy,
    );

    if (!result.valid) {
      console.error(result.errors.join('\n'));
      if (policy.mode === 'strict') process.exit(1);
      console.warn('Advisory mode: validation warning does not block the workflow.');
    } else {
      console.log('Governance validation passed.');
    }
    break;
  }
  default:
    printUsage();
}

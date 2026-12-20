import { resolve } from 'node:path';
import { validateContent } from './lib/validateContent';

function parseArgs(argv: string[]) {
  const args = new Map<string, string | boolean>();
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token) continue;
    if (token === '--fixtures' || token === '--require-launch') {
      args.set(token, true);
    } else if (token === '--dir' || token === '--public') {
      const next = argv[i + 1];
      if (next) {
        args.set(token, next);
        i++;
      }
    } else if (!token.startsWith('-') && !args.has('--dir')) {
      args.set('--dir', token);
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const rootDir = process.cwd();
const dirArg = args.get('--dir');
const publicArg = args.get('--public');

const outcome = validateContent({
  rootDir,
  contentDir: typeof dirArg === 'string' ? resolve(rootDir, dirArg) : undefined,
  publicDir:
    typeof publicArg === 'string' ? resolve(rootDir, publicArg) : undefined,
  includeFixtures: args.get('--fixtures') === true,
  requireLaunch: args.get('--require-launch') === true,
});

if (!outcome.ok || !outcome.bundle) {
  console.error('Content validation failed:');
  for (const err of outcome.errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

const fixtureSummary =
  args.get('--fixtures') === true
    ? ` (+ ${outcome.bundle.fixtureProjects.length} fixture project(s), ${outcome.bundle.fixtureWriting.length} fixture writing, ${outcome.bundle.fixtureDesigns.length} fixture design(s))`
    : '';

console.log(
  `Content valid: ${outcome.bundle.projects.length} published project(s), ${outcome.bundle.writing.length} writing entry(ies), ${outcome.bundle.designs.length} design(s), ${outcome.bundle.regions.length} region(s), ${outcome.bundle.slots.length} slot(s)${fixtureSummary}.`,
);

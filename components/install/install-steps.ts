import { compilerUrl } from '@/lib/shared';
import type { System } from './system-icons';

export type Choice = { name: string; command: string };
export type Step = { note: string } & ({ command: string } | { choices: Choice[] });

const install = 'cargo install --locked --path crates/driver/host --bin hopper';

export const installChoices: Choice[] = [{ name: 'From the compiler checkout', command: install }];

export const platforms: { system: System; processor: string }[] = [
  { system: 'Linux', processor: 'CI tested' },
  { system: 'macOS', processor: 'CI tested' },
  { system: 'Windows', processor: 'CI tested' },
];

export const ways: { name: string; steps: Step[] }[] = [
  {
    name: 'Build from source',
    steps: [
      { note: 'get the source', command: `git clone ${compilerUrl}.git hopper && cd hopper` },
      { note: 'build and install the command', command: install },
      { note: 'run the sample with the interpreter', command: 'hopper run demo tests/run' },
    ],
  },
];

export const shownCommands = ways.flatMap(({ steps }) =>
  steps.flatMap((step) =>
    'choices' in step ? step.choices.map(({ command }) => command) : [step.command],
  ),
);

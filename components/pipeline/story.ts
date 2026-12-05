import { runCommand } from '@/lib/compiler/project';

export type StoryRow = [line: number, text: string];
export const mainLine = 5;
export type Stage = { tab: string; file: string; title: string; text: string; rows: StoryRow[] };

// Captured from Hopper's `dump` commands for content/home/story.hop.
const thir: StoryRow[] = [
  [1, 'fn @demo:main::AddTwo(%arg0 value: i32) -> i32 {'],
  [2, '  return add i32(%arg0: i32, 2: i32): i32'],
  [2, '}'],
  [0, ''],
  [5, 'fn @demo:main::main() -> i32 {'],
  [6, '  return call @demo:main::AddTwo(40: i32): i32'],
  [6, '}'],
];

const mir: StoryRow[] = [
  [1, 'fn @demo:main::AddTwo(%arg0: i32) -> i32 {'],
  [2, 'bb0:'],
  [2, '  %bb0.0: i32 = add i32 %arg0, i32 2'],
  [2, '  return %bb0.0'],
  [2, '}'],
  [0, ''],
  [5, 'fn @demo:main::main() -> i32 {'],
  [6, 'bb0:'],
  [6, '  %bb0.0: i32 = call @demo:main::AddTwo(i32 40) -> i32'],
  [6, '  return %bb0.0'],
  [6, '}'],
];

const llvm: StoryRow[] = [
  [1, 'define i32 @p_64656d6f3a6d61696e_41646454776f(i32 %a0) {'],
  [2, 'entry:'],
  [2, '  %r0_0 = add i32 %a0, 2'],
  [2, '  ret i32 %r0_0'],
  [2, '}'],
  [0, ''],
  [5, 'define i32 @p_64656d6f3a6d61696e_6d61696e() {'],
  [6, 'entry:'],
  [6, '  %r0_0 = call i32 @p_64656d6f3a6d61696e_41646454776f(i32 40)'],
  [6, '  ret i32 %r0_0'],
  [6, '}'],
];

export const stages: Stage[] = [
  {
    tab: 'Source',
    file: 'src/main.hop',
    title: 'You write a program.',
    text: 'Scroll to follow one small program through Hopper. Each band points back to its source.',
    rows: [],
  },
  {
    tab: 'THIR',
    file: 'main.thir',
    title: 'Names and types get resolved.',
    text: 'The checker knows which function and parameter each expression refers to and that the operands are `i32`.',
    rows: thir,
  },
  {
    tab: 'MIR',
    file: 'main.mir',
    title: 'Code becomes blocks and operations.',
    text: 'The same MIR is checked for ownership and used by both the interpreter and the native backend.',
    rows: mir,
  },
  {
    tab: 'LLVM IR',
    file: 'main.ll',
    title: 'The native backend emits LLVM IR.',
    text: 'The LLVM backend writes the input that Clang uses to produce a native object.',
    rows: llvm,
  },
  {
    tab: 'Run',
    file: 'terminal',
    title: 'Run it without a native build.',
    text: 'The browser and `hopper run` use the MIR interpreter. They return the same value.',
    rows: [
      [0, `> ${runCommand}`],
      [6, 'Program exited with 42'],
    ],
  },
];

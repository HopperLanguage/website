'use client';
import { Calculator, Cpu, ShieldCheck, Siren, Wrench, Zap } from 'lucide-react';
import { Inline } from './inline';
import { Section } from './page-width';
import { RevealItem, RevealList } from './reveal';
import { SectionHeading } from './section-heading';

/** When the feature does its work: while compiling, while the program runs, or at your desk. */
const compiling = 'text-brand';
const running = 'text-brand-3';
const tooling = 'text-brand-2';

const features = [
  {
    icon: ShieldCheck,
    when: compiling,
    title: 'Moves and borrows, checked',
    text: 'A struct moves when it is passed, and a `&mut` borrow cannot overlap a reference still in use. The compiler finds both before the program runs.',
  },
  {
    icon: Calculator,
    when: compiling,
    title: 'Constants at compile time',
    text: '`const` values, and the expressions that use them, are worked out while compiling. The compiler evaluates them with the same MIR interpreter used by the playground.',
  },
  {
    icon: Siren,
    when: running,
    title: 'Checks that stay on',
    text: 'Runtime array indexes are checked before access. The interpreter and LLVM use the same checked program.',
  },
  {
    icon: Wrench,
    when: tooling,
    title: 'Editor-aware diagnostics',
    text: 'See diagnostics, type information, definitions, and rename in the language server.',
  },
  {
    icon: Zap,
    when: tooling,
    title: 'An editor that keeps up',
    text: 'The language server re-checks only the modules an edit affects, and keeps answering while the code is broken.',
  },
  {
    icon: Cpu,
    when: compiling,
    title: 'Native on three systems',
    text: 'Native builds and debug-symbol generation are tested on Linux, macOS, and Windows with Clang.',
  },
];

/** What the compiler does for you: one line of features beside the heading, like the walkthrough's steps. */
export function Features() {
  return (
    <Section className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <SectionHeading alignLeft eyebrow="What you get" title="A compiler that has your back">
          Hopper is young, but its checks are already strict. Here is what the compiler does for
          every program today.
        </SectionHeading>
      </div>
      <RevealList ordered className="border-l">
        {features.map(({ icon: Icon, when, title, text }) => (
          <RevealItem
            key={title}
            className={`relative flex gap-4 border-b py-7 pl-7 last:border-b-0 sm:pl-9 ${when}`}
          >
            {/* The feature's mark on the line, in the color of when it does its work. */}
            <span
              aria-hidden="true"
              className="absolute top-9 -left-[5px] size-2.5 rounded-full bg-current ring-4 ring-fd-background"
            />
            <Icon aria-hidden className="mt-1.5 size-5 shrink-0" />
            <div>
              <h3 className="font-display text-2xl font-bold text-fd-foreground">{title}</h3>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-fd-muted-foreground">
                <Inline text={text} />
              </p>
            </div>
          </RevealItem>
        ))}
      </RevealList>
    </Section>
  );
}

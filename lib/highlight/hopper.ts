import type { LanguageRegistration } from 'shiki';
// shortcut: a copy of VSCodeExt/syntaxes/hopper.tmLanguage.json; copy it
// again when the editor grammar changes.
import grammar from './hopper.tmLanguage.json';

/** Hopper's TextMate grammar, under the fence name `hopper`. */
export const hopper = {
  ...grammar,
  name: 'hopper',
  aliases: ['hop'],
} as unknown as LanguageRegistration;

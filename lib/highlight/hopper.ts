import type { LanguageRegistration } from 'shiki';
import grammar from './hopper.tmLanguage.json';

/** Hopper's TextMate grammar, under the fence name `hopper`. */
export const hopper = {
  ...grammar,
  name: 'hopper',
  aliases: ['hop'],
} as unknown as LanguageRegistration;

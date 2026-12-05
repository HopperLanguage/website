export const MAIN = 'src/main.hop';
export const checkCommand = 'hopper check demo src';
export const runCommand = 'hopper run demo src';

export function projectOf(code: string, modules: Record<string, string> = {}) {
  return { [MAIN]: code, ...modules };
}

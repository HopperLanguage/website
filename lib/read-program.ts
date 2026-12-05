import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** The example program at `content/<name>.hop`. Programs are content, so the code holds none. */
export function readProgram(name: string) {
  return readFile(join(process.cwd(), 'content', `${name}.hop`), 'utf8');
}

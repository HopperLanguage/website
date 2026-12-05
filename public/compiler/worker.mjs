import init, { Compiler } from './host.js';
import { createSession } from './session.mjs';

const ready = init();
const handle = createSession(() => new Compiler());
self.onmessage = async ({ data }) => {
  try {
    await ready;
    self.postMessage(handle(data));
  } catch {
    self.postMessage({ id: data.id, failure: 'the compiler could not start' });
  }
};

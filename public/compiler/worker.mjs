// The compiler owns checking and evaluation; this worker formats results for the sample terminal.
import init, { Compiler } from './host.js';

const ready = init();
const packageName = 'demo';

self.onmessage = async ({ data: { id, files } }) => {
  let session;
  try {
    await ready;
    session = new Compiler();
    for (const [file, source] of Object.entries(files)) {
      const path = file.replace(/^src\//, '');
      session.load_file(`file:///hopper/${path}`, packageName, path, source);
    }
    const request = (method, params) =>
      JSON.parse(session.message(JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })));
    const checked = request('hopper/check', {});
    if (checked.error) throw new Error(checked.error.message);
    const diagnostics = checked.result.map(({ location, message }) => {
      const { line, character } = location.range.start;
      const file = new URL(location.uri).pathname.replace(/^\/hopper\//, '');
      return `${file}:${line + 1}:${character + 1}: error: ${message}`;
    }).join('\n');
    if (diagnostics) {
      self.postMessage({ id, diagnostics, run: null });
      return;
    }
    const reply = request('hopper/run', { module: 'demo:main' });
    const run = reply.error ? null : {
      output: reply.result.value === null ? [] : [
        { stream: 'stdout', text: `${reply.result.value}\n` },
      ],
      exit_code: 0,
    };
    self.postMessage({ id, diagnostics: reply.error?.message ?? '', run });
  } catch {
    self.postMessage({ id, failure: 'the compiler could not start' });
  } finally {
    session?.free();
  }
};

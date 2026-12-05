const manifest = 'hopper.toml';
const origin = 'file:///hopper/';
const sourcePath = /^src\/.+\.hop$/;

const uriOf = (file) => origin + file.split('/').map(encodeURIComponent).join('/');
const fileOf = (uri) => decodeURIComponent(uri.slice(origin.length));
const point = ({ line, character }) => ({ line: line + 1, column: character + 1 });
const span = ({ start, end }) => ({ start: point(start), end: point(end) });
const place = ({ uri, range }, message) => ({ file: fileOf(uri), ...span(range), message });

const severityOf = { 1: 'error', 2: 'warning', 3: 'info', 4: 'hint' };
const completionKinds = {
  2: 'Method',
  3: 'Function',
  5: 'Field',
  6: 'Variable',
  9: 'Module',
  8: 'Interface',
  13: 'Enum',
  20: 'Enum',
  21: 'Constant',
  22: 'Struct',
  25: 'TypeParameter',
};

/** Adapt the site's original UI messages to Hopper's existing LSP and run protocol. */
export function createSession(makeCompiler) {
  let compiler;
  let packageName;
  let documents = new Map();
  let diagnostics = [];

  function request(method, params) {
    return JSON.parse(compiler.message(JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })));
  }

  function notify(method, params) {
    const messages = JSON.parse(
      compiler.messages(JSON.stringify({ jsonrpc: '2.0', method, params })),
    );
    const published = messages.filter(
      (message) => message.method === 'textDocument/publishDiagnostics',
    );
    if (!published.length) throw new Error('the compiler could not update the document');
    diagnostics = published.flatMap(({ params: { uri, diagnostics } }) =>
      diagnostics.map((entry) => ({
        severity: severityOf[entry.severity] ?? 'error',
        code: String(entry.code ?? ''),
        message: entry.message,
        place: place({ uri, range: entry.range }, entry.message),
        related: (entry.relatedInformation ?? []).map(({ location, message }) =>
          place(location, message),
        ),
      })),
    );
  }

  function sync(files) {
    const name = files[manifest]?.match(/^[ \t]*name[ \t]*=[ \t]*["']([^"'\n]+)["']/m)?.[1];
    if (manifest in files && !name) throw new Error('hopper.toml needs a package name');
    const nextPackage = name ?? 'demo';
    const sources = Object.entries(files).filter(([file]) => sourcePath.test(file));
    const nextNames = new Set(sources.map(([file]) => file));
    if (
      !compiler ||
      packageName !== nextPackage ||
      [...documents.keys()].some((file) => !nextNames.has(file))
    ) {
      const next = makeCompiler();
      compiler?.free();
      compiler = next;
      packageName = nextPackage;
      documents = new Map();
      diagnostics = [];
    }
    // Keep the per-worker compiler and its incremental checks for ordinary edits.
    for (const [file, text] of sources) {
      const uri = uriOf(file);
      const old = documents.get(file);
      if (!old) {
        compiler.load_file(uri, packageName, file.slice('src/'.length), text);
        notify('textDocument/didOpen', {
          textDocument: { uri, languageId: 'hopper', version: 1, text },
        });
        documents.set(file, { version: 1, text });
      } else if (old.text !== text) {
        const version = old.version + 1;
        notify('textDocument/didChange', {
          textDocument: { uri, version },
          contentChanges: [{ text }],
        });
        documents.set(file, { version, text });
      }
    }
  }

  return ({ id, files, place: wanted, run }) => {
    try {
      sync(files);
      if (wanted) {
        const params = {
          textDocument: { uri: uriOf(wanted.file) },
          position: { line: wanted.line - 1, character: wanted.column - 1 },
        };
        if (wanted.completion) {
          const reply = request('textDocument/completion', params);
          const suggestions = reply.result ?? [];
          const edit = suggestions[0]?.textEdit;
          return {
            id,
            completion: edit
              ? {
                  ...span(edit.range),
                  items: suggestions.map((item) => ({
                    name: item.label,
                    kind: completionKinds[item.kind] ?? 'Variable',
                    detail: item.detail ?? null,
                    snippet: item.insertTextFormat === 2 ? (item.textEdit?.newText ?? null) : null,
                  })),
                }
              : null,
          };
        }
        const hover = request('textDocument/hover', params).result?.contents?.value ?? null;
        const definition = request('textDocument/definition', params).result;
        return { id, hover, definition: definition ? place(definition) : null };
      }
      if (!run) return { id, entries: diagnostics };
      const reply = request('hopper/run', {
        module: `${packageName}:main`,
        color: true,
        sourceRoot: origin,
      });
      if (reply.error)
        return {
          id,
          diagnostics: reply.error.message,
          run: null,
        };
      const { type, value, output = [] } = reply.result;
      if (type !== 'void' && (type !== 'i32' || !/^-?\d+$/.test(value))) {
        return { id, failure: 'the compiler returned an invalid exit status' };
      }
      return {
        id,
        diagnostics: '',
        run: { output, exit_code: value === null ? 0 : Number(value) },
      };
    } catch (error) {
      return { id, failure: error instanceof Error ? error.message : String(error) };
    }
  };
}

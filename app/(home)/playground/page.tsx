import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Playground',
  description: 'Try Hopper in a browser with the compiler’s real language server.',
};

export default function PlaygroundPage() {
  return (
    <main className="h-[calc(100dvh-3.5rem)] min-h-96 p-2 sm:p-3">
      <h1 className="sr-only">Playground</h1>
      <iframe
        className="size-full rounded-xl border"
        src="/editor/index.html"
        title="Hopper compiler playground"
      />
    </main>
  );
}

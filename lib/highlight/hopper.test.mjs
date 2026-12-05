import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { zedOneDark } from './zed-one.ts';

test('Hopper syntax scopes render distinct colors and do not reserve Peeper-only names', async () => {
  const grammar = JSON.parse(await readFile(new URL('./hopper.tmLanguage.json', import.meta.url)));
  const highlighter = await createHighlighterCore({
    langs: [{ ...grammar, name: 'hopper' }],
    themes: [zedOneDark],
    engine: createJavaScriptRegexEngine(),
  });
  try {
    const [line] = highlighter.codeToTokensBase('fn catch(value: i4096) -> bf16 { return true; }', {
      lang: 'hopper',
      theme: zedOneDark.name,
    });
    const colorOf = (text) => line.find(({ content }) => content.trim() === text)?.color;
    assert.equal(colorOf('fn'), '#B477CF');
    assert.equal(colorOf('catch'), '#73ADE9');
    assert.equal(colorOf('i4096'), '#6EB4BF');
    assert.equal(colorOf('bf16'), '#6EB4BF');
    assert.equal(colorOf('true'), '#BF956A');
  } finally {
    highlighter.dispose();
  }
});

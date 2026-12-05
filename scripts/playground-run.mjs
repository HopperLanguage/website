// Use the compiler playground's open models and the same runner as the docs.
import { models } from './main.mjs';

const button = document.createElement('button');
button.textContent = 'Run';
button.disabled = models.size === 0;
const result = document.createElement('output');
result.setAttribute('aria-live', 'polite');
document.querySelector('header').append(button, result);

const worker = new Worker('/compiler/worker.mjs', { type: 'module' });
const finished = (message) => {
  result.textContent = message;
  button.disabled = false;
};
worker.addEventListener('message', ({ data }) => {
  const messages = data.run?.output.map(({ text }) => text).join('');
  finished(data.failure ?? (data.diagnostics || messages || 'Finished'));
});
worker.addEventListener('error', () => finished('The compiler could not start.'));
button.addEventListener('click', () => {
  button.disabled = true;
  result.textContent = 'Running…';
  const files = Object.fromEntries([...models].map(([name, model]) => [name, model.getValue()]));
  worker.postMessage({ id: 1, files });
});

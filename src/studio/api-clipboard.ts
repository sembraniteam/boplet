import {requiredElement} from '../dom.ts';

export function mountApiClipboard(getUrl: () => string) {
 const button = requiredElement('copy-portrait-api', HTMLButtonElement);
 const panel = requiredElement('copy-feedback');
 const manual = requiredElement('copy-manual', HTMLInputElement);
 const feedback = requiredElement('copy-feedback-text');
 const announcement = requiredElement('copy-announcement');
 let attempt = 0;
 let timeout: ReturnType<typeof setTimeout>|undefined;

 function hide() {
  panel.hidden = true;
  announcement.textContent = '';
 }
 panel.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  ++attempt;
  clearTimeout(timeout);
  hide();
  button.focus();
 });
 button.addEventListener('click', async () => {
  const id = ++attempt;
  const url = getUrl();
  clearTimeout(timeout);
  let copied = false;
  try {
   await navigator.clipboard.writeText(url);
   copied = true;
  } catch { /* The current request can still show the selectable URL below. */ }
  if (id !== attempt) return;
  if (!copied) manual.value = url;
  const message = copied ? 'API URL copied.' : 'Could not copy automatically. Copy the URL below.';
  feedback.textContent = announcement.textContent = message;
  panel.hidden = false;
  manual.hidden = copied;
  if (copied) timeout = setTimeout(hide, 4000);
  else {
   manual.focus();
   manual.select();
  }
 });
}

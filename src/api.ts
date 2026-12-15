import {choicesFor, demoMovement, modeChoices, V1_DEFAULTS, BOPLET_API_PATH} from './avatar/v1-options.ts';
import {requiredElement} from './dom.ts';

type Choice = Readonly<{label: string; value: string|number}>;

function fillSelect(select: HTMLSelectElement, options: readonly Choice[], value: string) {
 select.replaceChildren(...options.map(option => new Option(option.label, String(option.value))));
 select.value = value;
}

function setDownload(link: HTMLAnchorElement, href: string|undefined) {
 if (href) {
  link.href = href;
  link.removeAttribute('aria-disabled');
 } else {
  link.removeAttribute('href');
  link.setAttribute('aria-disabled','true');
 }
}

function mountApiDemo() {
 const form = requiredElement('api-form', HTMLFormElement);
 const seed = requiredElement('api-seed', HTMLInputElement);
 const mode = requiredElement('api-mode', HTMLSelectElement);
 const motion = requiredElement('api-motion', HTMLSelectElement);
 const frame = requiredElement('api-frame', HTMLSelectElement);
 const urlField = requiredElement('api-url', HTMLInputElement);
 const image = requiredElement('api-avatar', HTMLImageElement);
 const svg = requiredElement('api-svg', HTMLAnchorElement);
 const lottie = requiredElement('api-lottie', HTMLAnchorElement);
 const dot = requiredElement('api-dot', HTMLAnchorElement);
 const status = requiredElement('api-status');
 const note = requiredElement('api-motion-note');
 const embed = requiredElement('api-embed');

 fillSelect(mode, modeChoices, V1_DEFAULTS.mode);
 fillSelect(motion, demoMovement, 'delight');
 fillSelect(frame, choicesFor('frame'), V1_DEFAULTS.frame);
 seed.value = V1_DEFAULTS.seed;

 function render() {
  const name = seed.value.trim() || V1_DEFAULTS.seed;
  const still = motion.value === 'still';
  const options = new URLSearchParams({seed:name,mode:mode.value,motion:still?V1_DEFAULTS.motion:motion.value,frame:frame.value});
  const endpoint = new URL(BOPLET_API_PATH+'/svg', location.origin);
  endpoint.search = new URLSearchParams(options).toString();
  endpoint.searchParams.set('size',String(V1_DEFAULTS.size));
  endpoint.searchParams.set('animation', String(!still));
  image.src = urlField.value = endpoint.href;
  image.alt = name+' avatar';
  setDownload(svg,endpoint.href);
  setDownload(lottie,still?undefined:BOPLET_API_PATH+'/lottie?'+options);
  setDownload(dot,still?undefined:BOPLET_API_PATH+'/dotlottie?'+options);
  note.hidden = !still;
  embed.textContent = '<img src="'+endpoint.href.replaceAll('&','&amp;')+'" alt="Boplet avatar" width="256" height="256">';
 }
 form.addEventListener('input', render);
 form.addEventListener('submit', event => event.preventDefault());
 requiredElement('copy-api',HTMLButtonElement).addEventListener('click',async () => {
  try {
   await navigator.clipboard.writeText(urlField.value);
   status.textContent = 'API URL copied.';
  } catch {
   urlField.focus();
   urlField.select();
   status.textContent = 'Select and copy the URL above.';
  }
 });
 render();
}

mountApiDemo();

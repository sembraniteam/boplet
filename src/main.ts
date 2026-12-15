import type {Mode, PortraitState} from './avatar/portrait-types.ts';
import {isMode, presets, svg, seeded, presetAt, shareQuery, STUDIO_DEFAULT_FRAME, randomisedPortrait} from './avatar/boplet-state.ts';
import {randomEnglishName} from './avatar/english-names.ts';
import {buildTiles} from './components/portrait-gallery.ts';
import {requiredElement} from './dom.ts';

function mountHome() {
 const input = requiredElement('seed', HTMLInputElement);
 const form = requiredElement('seed-form', HTMLFormElement);
 const preview = requiredElement('portrait');
 const name = requiredElement('name');
 const gallery = requiredElement('cast');
 const modes = [...document.querySelectorAll<HTMLButtonElement>('[data-mode]')];

 let mode: Mode = 'color';
 let shuffled: PortraitState|undefined;
 const portrait = (): PortraitState => ({
  ...(shuffled ?? seeded(input.value)),
  mode,
  frame: STUDIO_DEFAULT_FRAME,
 });

 const paintGallery = buildTiles(gallery, index => {
  preview.scrollIntoView({block: 'nearest'});
  setName(presetAt(index).seed);
 }, {mode});

 function render() {
  const state = portrait();
  preview.innerHTML = svg({...state,frame:'square',motion:'still'},false,480,0);
  name.textContent = state.seed;
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  for (const button of gallery.querySelectorAll<HTMLButtonElement>('.tile')) {
   const preset = presets[Number(button.dataset.i)];
   button.setAttribute('aria-pressed', String(preset?.name === state.seed));
  }
 }
 function setName(value: string, selection?: PortraitState) {
  input.value = value;
  shuffled = selection;
  render();
 }
 input.addEventListener('input', event => {
  if (!(event instanceof InputEvent && event.isComposing)) setName(input.value);
 });
 input.addEventListener('compositionend', () => setName(input.value));
 requiredElement('shuffle', HTMLButtonElement).addEventListener('click', () => {
  const selection = randomisedPortrait(randomEnglishName(input.value));
  setName(selection.seed, selection);
 });
 for (const button of modes) {
  button.addEventListener('click', () => {
   const next = button.dataset.mode;
   if (!isMode(next) || next === mode) return;
   mode = next;
   paintGallery(mode);
   render();
  });
 }
 form.addEventListener('submit', event => {
  event.preventDefault();
  location.assign('./studio.html?'+shareQuery(portrait()));
 });
 render();
}

const query = new URLSearchParams(location.search);
if (['seed','preset','portraitStyle'].some(key => query.has(key))) {
 location.replace('./studio.html'+location.search+location.hash);
} else {
 mountHome();
}

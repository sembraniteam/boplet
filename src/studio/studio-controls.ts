import {requiredElement} from '../dom.ts';
import {names, normaliseHex, resolveField, type Field} from '../avatar/v1-options.ts';
import type {PortraitState} from '../avatar/portrait-types.ts';
import {studioChoicesFor} from './studio-workflow.ts';

const groups: Record<string, readonly Field[]> = {
  'character-fields': ['hair','headwear','top'],
  'face-fields': ['eyes','brows','nose','mouth'],
  'accessory-fields': ['wear','earring','hairAccessory','beard','moustache'],
  'colour-preset-fields': ['palette'],
  'canvas-fields': ['frame'],
};

export function mountTraitControls(change: (patch: Partial<PortraitState>) => void): void {
  for (const [id, keys] of Object.entries(groups)) for (const field of keys) {
    const label = document.createElement('label');
    const input = document.createElement('select');
    input.id = 'field-' + field;
    label.htmlFor = input.id;
    label.textContent = names[field];
    for (const choice of studioChoicesFor(field)) input.add(new Option(choice.label, String(choice.value)));
    input.addEventListener('change', () => {
      const value = resolveField(field, input.value);
      if (field === 'frame' && typeof value === 'string') change({frame: value});
      if (field !== 'frame' && typeof value === 'number') change({[field]: value});
    });
    label.append(input);
    requiredElement(id).append(label);
  }
}

export function bindHexField(input: HTMLInputElement, error: HTMLElement, commit: (hex: string) => void) {
  let committed = input.value;
  let draft = false;
  const setInvalid = (invalid: boolean) => {
    if (invalid) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    error.hidden = !invalid;
  };
  const discard = () => {
    draft = false;
    input.value = committed;
    setInvalid(false);
  };
  input.setAttribute('aria-describedby', error.id);
  input.addEventListener('input', () => { draft = true; });
  input.addEventListener('change', () => {
    const hex = normaliseHex(input.value);
    if (!hex) {
      draft = true;
      setInvalid(true);
      return;
    }
    draft = false;
    setInvalid(false);
    commit(hex);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' && draft) {
      event.preventDefault();
      discard();
    }
  });
  return {
    discard,
    sync(value: string) {
      committed = value;
      if (!draft) discard();
    },
  };
}

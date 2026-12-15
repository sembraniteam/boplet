import type {PortraitState} from '../avatar/portrait-types.ts';
import {choicesFor, optionToken, retiredStudioHair, type Field} from '../avatar/v1-options.ts';

const compareLabels = new Intl.Collator('en', { sensitivity:'base' }).compare;
export const studioChoicesFor = (field: Field) =>
  choicesFor(field).filter(({value})=>field!=='hair'||value!==retiredStudioHair.old).sort((a, b) => compareLabels(a.label, b.label));

export function replacePortrait(current: PortraitState, next: PortraitState): PortraitState {
  // Name, random and preset use a fresh character, but keep the user's canvas and motion.
  const {mode, frame, motion, bg, transparent} = current;
  return {...next, mode, frame, motion, bg, transparent};
}

const exportExtensions = {png:'png',svg:'svg',lottie:'json',dot:'lottie'} as const;
export type ExportFormat = keyof typeof exportExtensions;
export const isExportFormat = (value: string | undefined): value is ExportFormat =>
  value !== undefined && Object.hasOwn(exportExtensions, value);

export function captureExport(state: PortraitState, frame: number, format: ExportFormat) {
  const portrait = {...state};
  const name = 'boplet-'+(optionToken(portrait.seed)||'portrait');
  return {portrait, frame, format, filename: name+'.'+exportExtensions[format]};
}

import {lottie} from '../src/avatar/boplet-render.ts';
import {dotLottie} from '../src/avatar/dotlottie.ts';
import {fromSearch, svg} from '../src/avatar/boplet-state.ts';
import {choicesFor, fieldKeys, modeChoices, motionChoices, optionAliases, paintKeys, V1_DEFAULTS, BOPLET_API_PATH, V1_SIZE} from '../src/avatar/v1-options.ts';
import {parseV1Query, type AvatarFormat} from '../src/avatar/v1-query.ts';
import type {Frame, Mode, MotionName, PaintKey} from '../src/avatar/portrait-types.ts';

export type {AvatarFormat};
export type {Frame, Mode, MotionName, PaintKey};

type Trait = Exclude<(typeof fieldKeys)[number], 'frame'>;
type Controls = Partial<Record<Trait, string | number> & Record<PaintKey, string>>;
export type AvatarOptions = Controls & {
  seed?: string;
  mode?: Mode | 'colour';
  frame?: Frame;
  motion?: MotionName;
  bg?: string;
  background?: string;
  transparent?: boolean;
};
export type SvgOptions = AvatarOptions & {
  animation?: boolean; size?: number;
  /** Supply a unique prefix per inline avatar; omit for byte-identical v1 HTTP output. */
  idPrefix?: string;
};

function queryFor(options: SvgOptions, format: AvatarFormat) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value !== undefined) params.set(key, String(value));
  }
  if (params.toString().length > 2047) throw new RangeError('Query string is too long');
  const result = parseV1Query(params, format);
  if (result.ok === false) throw new RangeError('Invalid avatar option: ' + result.parameter);
  return result.query;
}

/** Render the same SVG as the v1 HTTP API without a network request. */
export function createAvatar(options: SvgOptions = {}): string {
  const {idPrefix, ...query} = options;
  if (idPrefix !== undefined && (typeof idPrefix !== 'string' || !/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(idPrefix))) {
    throw new RangeError('Invalid avatar ID prefix');
  }
  const {selection, animated, size} = queryFor(query, 'svg');
  return svg(fromSearch(selection), animated, size, animated ? undefined : 0,
    idPrefix===undefined ? undefined : 'boplet-'+idPrefix+'-mask');
}

export function createLottie(options: AvatarOptions = {}): object {
  const {selection} = queryFor(options, 'lottie');
  return lottie(fromSearch(selection));
}

export function createDotLottie(options: AvatarOptions = {}): Blob {
  return dotLottie(createLottie(options));
}

export const catalog = {
  version: 1,
  apiPath: BOPLET_API_PATH,
  defaults: V1_DEFAULTS,
  size: V1_SIZE,
  modes: modeChoices,
  motion: motionChoices,
  colours: paintKeys,
  fields: Object.fromEntries(fieldKeys.map(field => [field, choicesFor(field)])),
  aliases: optionAliases,
} as const;

import {isField, isPaint, normaliseHex, resolveField, resolveMode, resolveMotion, V1_SIZE} from './v1-options.ts';
export type AvatarFormat = 'svg' | 'lottie' | 'dotlottie';
const scalarKeys = new Set(['seed','mode','motion','animation','size','bg','background','transparent','download']);

export function parseBoolean(value: string | null): boolean | null {
  if (value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return null;
}

interface AvatarQuery {
  selection: URLSearchParams;
  animated: boolean;
  download: boolean;
  size: number;
}
type ParseResult = {ok: true; query: AvatarQuery} | {ok: false; parameter: string};

export function parseV1Query(source: URLSearchParams, format: AvatarFormat): ParseResult {
  const selection = new URLSearchParams();
  const invalid = (parameter: string): ParseResult => ({ok:false, parameter});
  const seen = new Set<string>();
  for (const [key, value] of source) {
    if (seen.has(key) || (!scalarKeys.has(key) && !isField(key) && !isPaint(key))) return invalid(key);
    seen.add(key);
    if (key === 'seed') {
      if (value.trim().length > 64) return invalid(key);
      selection.set(key, value);
    } else if (key === 'mode') {
      const mode = resolveMode(value);
      if (!mode) return invalid(key);
      selection.set(key, mode);
    } else if (key === 'motion') {
      if (!resolveMotion(value)) return invalid(key);
      selection.set(key, value);
    } else if (key === 'bg' || key === 'background' || isPaint(key)) {
      const hex = normaliseHex(value);
      if (!hex) return invalid(key);
      selection.set(key, hex);
    } else if (key === 'transparent') {
      const parsed = parseBoolean(value);
      if (parsed === null) return invalid(key);
      selection.set(key, parsed ? '1' : '0');
    } else if (isField(key)) {
      const choice = resolveField(key,value);
      if (choice === undefined) return invalid(key);
      selection.set(key, String(choice));
    }
  }
  const animation = source.get('animation'), attachment = source.get('download'), sizeValue = source.get('size');
  const animated = animation === null ? false : parseBoolean(animation);
  const download = attachment === null ? false : parseBoolean(attachment);
  const size = sizeValue === null ? V1_SIZE.default : Number(sizeValue);
  if (animated === null) return invalid('animation');
  if (download === null) return invalid('download');
  if (sizeValue !== null && (!/^\d{2,4}$/.test(sizeValue) || size < V1_SIZE.min || size > V1_SIZE.max || format !== 'svg')) return invalid('size');
  if (format !== 'svg' && animation !== null) return invalid('animation');
  return {ok:true, query:{selection, animated, download, size}};
}


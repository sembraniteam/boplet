import { fromSearch, svg } from '../src/avatar/front-state.ts';
import { motionChoices, optionAliases, optionToken, paintKeys, BOPLET_API_PATH, V1_SIZE } from '../src/avatar/v1-options.ts';
import { parseV1Query } from '../src/avatar/v1-query.ts';
import {lottie} from '../src/avatar/front-ink.ts';
import {dotLottie} from '../src/avatar/dotlottie.ts';

const formats = {
  svg: 'image/svg+xml; charset=utf-8',
  lottie: 'application/json; charset=utf-8',
  dotlottie: 'application/zip',
} as const;
type Format = keyof typeof formats;
const isFormat = (value: string): value is Format => Object.hasOwn(formats, value);
const motion = motionChoices.map(({id, title}) => ({value:id, label:title}));
const description = {
  version:1, style:'boplet', formats:Object.keys(formats), examples:['Rory','Miles','Inez','Mira','Amal'],
  motion, options:optionAliases, customColours:paintKeys,
  size:V1_SIZE,
};
const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};

export function respond(request: Request, body: BodyInit | null, status: number, extra: HeadersInit = {}): Response {
  const responseHeaders = new Headers(headers);
  new Headers(extra).forEach((value, key) => responseHeaders.set(key, value));
  // Standalone SVG documents need no external resources or script; SMIL still works.
  if(responseHeaders.get('Content-Type')?.startsWith('image/svg+xml')){
    responseHeaders.set('Content-Security-Policy',"default-src 'none'; base-uri 'none'; form-action 'none'");
  }
  return new Response(request.method === 'HEAD' ? null : body, {status, headers: responseHeaders});
}

function json(request: Request, data: object, status = 200, extra: Record<string, string> = {}): Response {
  return respond(request, request.method==='HEAD' ? null : JSON.stringify(data), status, {'Content-Type':'application/json; charset=utf-8', ...extra});
}
export function avatarApi(request: Request, url: URL): Response {
  const prefix=BOPLET_API_PATH+'/';
  const endpoint=url.pathname.startsWith(prefix)?url.pathname.slice(prefix.length):'';
  const format=isFormat(endpoint)?endpoint:undefined;
  if (!format && endpoint!=='options') return json(request, {error:'Endpoint not found',documentation:'/api.html'}, 404);
  if (request.method !== 'GET' && request.method !== 'HEAD') return json(request, {error:'Method not allowed'}, 405, {Allow:'GET, HEAD'});
  if (!format) return json(request, description);
  if (url.search.length > 2048) return json(request, {error:'Query string is too long'}, 414);
  const parsed = parseV1Query(url.searchParams, format);
  if (parsed.ok === false) return json(request, {error:'Invalid parameter',parameter:parsed.parameter,options:prefix+'options'}, 400);

  const {selection, animated, download, size} = parsed.query;
  const state = fromSearch(selection);
  const extension = format === 'dotlottie' ? 'lottie' : format === 'lottie' ? 'json' : 'svg';
  const outputHeaders: Record<string,string> = {'Content-Type':formats[format]};
  if (download || format === 'dotlottie') {
    outputHeaders['Content-Disposition'] = `attachment; filename="boplet-${optionToken(state.seed) || 'avatar'}.${extension}"`;
  }
  if (request.method === 'HEAD') return respond(request, null, 200, outputHeaders);
  if (format === 'svg') return respond(request, svg(state, animated, size, animated ? undefined : 0), 200, outputHeaders);
  const data = lottie(state, 'Boplet');
  return respond(request, format === 'lottie' ? JSON.stringify(data) : dotLottie(data, 'Boplet'), 200, outputHeaders);
}

import type Worker from '../worker/index.ts';

const artifact = new URL('../dist/server/index.js',import.meta.url);
const built: {default:typeof Worker} = await import(artifact.href);
export default built.default;

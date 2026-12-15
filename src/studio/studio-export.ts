import {saveDownload, svgBlob, svgToPng} from './browser-export.ts';
import {lottie, svg} from '../avatar/front-ink.ts';
import type {captureExport} from './studio-workflow.ts';

const EXPORT_SIZE = 1024;

export async function downloadPortrait({portrait, frame, filename, format}: ReturnType<typeof captureExport>): Promise<void> {
  let blob: Blob;
  switch (format) {
    case 'png':
      blob = await svgToPng(svg(portrait, false, EXPORT_SIZE, frame), EXPORT_SIZE);
      break;
    case 'svg':
      blob = svgBlob(svg(portrait, true, EXPORT_SIZE));
      break;
    case 'lottie':
      blob = new Blob([JSON.stringify(lottie(portrait, 'Boplet'))], {type: 'application/json'});
      break;
    case 'dot': {
      const {packageDotLottie} = await import('./official-dotlottie.ts');
      blob = await packageDotLottie(lottie(portrait, 'Boplet'));
      break;
    }
  }
  saveDownload(blob, filename);
}

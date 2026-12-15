# Boplet Avatars

An offline ESM avatar generator for Node.js and browser bundlers. It uses the same TypeScript renderer and option validation as Boplet's v1 HTTP API. No runtime dependencies, network calls, DOM, or account required to render. The exported avatars use the existing Boplet artwork.

Run `yarn build` in Boplet. From your app, install the generated SDK folder directly (adjust the path to your checkout):

```sh
yarn add --offline file:../Boplet/dist/sdk
```

For a self-contained app checkout, copy `dist/sdk/` into your app (for example, `vendor/boplet-avatars/`) and install that folder instead. Commit the copy if your app needs reproducible offline installs. The source folder `sdk/` is not the built package.

```ts
import { catalog, createAvatar, createLottie, createDotLottie } from 'boplet-avatars';

const options = { seed: 'Jordan', mode: 'color', frame: 'circle' } as const;
const svg = createAvatar({ ...options, animation: true, size: 256 });
const lottie = createLottie(options);       // JSON-serializable animation data
const dotLottie = createDotLottie(options); // Blob containing the .lottie file
console.log(catalog.fields.frame);
```

The SVG is still by default. Set `animation: true` for a loop. Lottie and dotLottie always export the selected motion. PNG is available in Boplet Studio and is not part of this package. Keep the same version, seed and options for consistent output.

For multiple SVGs pasted directly into one DOM, pass a distinct `idPrefix` for each (for example `idPrefix: 'user-42'`). Omit it for standalone SVG files, `<img>` sources, or byte-for-byte parity with API v1.

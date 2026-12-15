# Boplet

![Boplet: Faces with character. Six hand-drawn avatars in Ink and Colour.](public/boplet-cover.png)

Create a hand-drawn avatar from a name, then customise its look and movement in Studio. Choose Ink or Colour and export PNG, animated SVG, Lottie JSON or dotLottie.

Built with Vite, TypeScript and Tailwind CSS.

## Run locally

Requires Node.js 24 or later and Yarn Classic.

```sh
yarn install --frozen-lockfile
yarn dev
```

Open http://localhost:4173. Use `yarn test` to run the unit and integration tests. For browser tests, run `yarn playwright install chromium` once, then `yarn test:browser`. To run the same compatibility tests in WebKit, install it with `yarn playwright install webkit` and run `BOPLET_BROWSER=webkit yarn test:browser`.

Use `yarn preview` to build and preview the production Worker. For deployment with the API, use `dist/server/index.js` from `yarn build`.

## HTTP API

Open `/api` for the interactive docs. Try an animated portrait:

```text
GET /api/v1/boplet/svg?seed=Rory&animation=true&frame=circle
```

The API also serves `/lottie`, `/dotlottie` and `/options` under the same prefix. PNG is exported in Studio. Hosted API access follows the site's sharing settings.

## Offline SDK

Build the project, then install `dist/client/downloads/boplet-avatars-1.2.4.tgz` in your app. See the [SDK README](sdk/README.md) for usage.

Existing v1 API options and seed selection stay compatible. Pin an SDK release if you need identical artwork; never replace a published SDK tarball in place.

## Search and social previews

The default domain is `https://boplet.meetmefinn.com`. Change it in `site.config.ts` or set `BOPLET_SITE_URL` in your build environment:

```sh
BOPLET_SITE_URL=https://avatars.example.com yarn build
```

The build updates canonical links, social preview URLs, `robots.txt` and `sitemap.xml` together. This sets metadata only; point your hosting and DNS to the new domain separately.

Once the site is publicly accessible, submit `/sitemap.xml` in [Google Search Console](https://search.google.com/search-console/), then request indexing for the homepage. The sitemap helps Google discover pages; it does not guarantee indexing.

## Project layout

Generated with `yarn create vite boplet --template vanilla-ts`. The Vite root is the project root: `index.html`, `studio.html`, `api.html` and `404.html` are HTML entries. Frontend modules and styles are in `src/`, public assets in `public/`, and the Worker and offline package in `worker/` and `sdk/`.

## Test coverage

After installing Chromium with `yarn playwright install chromium`, run `yarn test:coverage` to combine the Node tests and Chromium flows. CI requires at least **80%** overall in lines, statements, functions and branches, and **80% statements in each executable source file**. Files with no runtime code are still listed but do not affect the gate.

Open `coverage/report/index.html` for line-by-line results, or import `coverage/report/lcov.info` in a coverage viewer. The scope is the Boplet TypeScript in `src/`, `worker/`, `sdk/`, and build/serve scripts and config. Test code, dependencies, generated bundles, and the coverage runner itself are excluded. HTML and CSS behaviour is checked by browser tests rather than counted as TypeScript coverage. Normal production builds do not include the coverage source maps.

# Christmas Window Escape

The game starts with the ingredients, recipe, parchment and keys. The secret phrase opens the window puzzle. Click or tap a digit to advance it from 0 to 9 and back to 0. With a digit focused, Enter and Space do the same. The game uses a proportional 1920 × 1080 stage and leaves the top and bottom 5% of the scene for the background.

## Build and preview

From the project directory, use Node.js and the WebP command-line encoder (`cwebp`). The supplied build was generated with Node.js 24.14.0, cwebp 1.6.0 and the pinned esbuild version in the lockfile. esbuild is a build-only dependency.

```sh
npm ci
npm run build
npm run preview
```

Open `http://localhost:8000/christmas-window-escape/`. The preview serves the production files from `docs/` under the same repository path as GitHub Pages. The root URL also works.

The build caches WebP encodes outside `docs/` using the source bytes, encoder version and settings. The original artwork stays in `images/`. The production font subset in `src/fonts/fraunces-game.woff2` covers printable ASCII, including the full ending message. If a future ending uses additional characters, regenerate the subset from `src/fonts/fraunces-latin.woff2` with FontTools and WOFF2 support before rebuilding.

## GitHub Pages and Genially

After approval, the production folder can be published through GitHub Pages using `/docs` as the publishing source. Use `https://english-with-svetlana.github.io/christmas-window-escape/` as the stable iframe URL after publication. Set the iframe to 16:9 and allow scripts. Use a landscape layout for the best readability on phones.

The stable HTML entry is a small loader. On each new document load, it asks the browser to revalidate `release.json` using HTTP cache mode `no-cache`. A cached copy of the HTML can still discover new game releases. Each manifest points to content-hashed JavaScript, CSS and images, and the browser can reuse unchanged URLs. The build writes fingerprinted files before replacing the manifest and keeps previous fingerprinted files available for older manifests that may still be served by the CDN. An open game uses its initial manifest for the entire session. The first-deployment build can be cleaned with `npm run build -- --prune`. Subsequent deployments should retain still-referenced assets until older manifests have aged out of CDN caches.

The preview server serves conditional responses for the entry and manifest, and long-lived cache headers for fingerprinted assets. GitHub Pages controls its own HTTP cache headers and CDN propagation. The loader can retrieve the latest manifest available to the CDN, and changes to the loader HTML itself depend on Pages' HTML caching. This setup uses no service worker and requires no URL changes in Genially.

The local build does not perform any Git or publishing operations.

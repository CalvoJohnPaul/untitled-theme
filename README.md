# Untitled Theme

[Untitled UI](<https://www.figma.com/file/5OtZ9gq2jAPCYkmVI2Dd8e/%E2%9D%96-PREVIEW-%E2%9D%96-Untitled-UI-%E2%80%93-PRO-VARIABLES-(v4.0)?type=design&mode=design&t=5D8GykVOy1OlJsxx-0>) icons and colors for [React](https://react.dev/), [Svelte](https://svelte.dev/) and [Solid](https://docs.solidjs.com/).

## Docs

- [@untitled-theme/colors](/packages/colors/README.md)
- [@untitled-theme/icons-react](/packages/icons-react/README.md)
- [@untitled-theme/icons-solid](/packages/icons-solid/README.md)
- [@untitled-theme/icons-svelte](/packages/icons-svelte/README.md)

## Package development

Use Node.js 26 (see `.nvmrc`) and pnpm. Turborepo coordinates workspace tasks.

The React, Solid, and colors packages build with tsdown. Svelte uses
`svelte-package` so consumer apps can compile the components themselves.

```sh
pnpm build
pnpm test
```

Icon packages support tree-shaking through ESM named imports and individual icon
subpaths. Framework runtimes are not bundled. The colors package keeps CSS imports
as side effects so bundlers don't discard the stylesheet.

The website uses Next.js with Turbopack and Tailwind CSS v4 through
`@tailwindcss/turbopack`.

## Static website

`pnpm website build` generates a static site in `website/out`, ready for any
static host. No Node.js server or API routes are needed in production.
The build generates a names-only icon index, numbered SVG preview pages
(`1.json`, `2.json`, etc., with up to 32 icons each), and
separate snippet JSON files. Previews load near the viewport; the dialog's code
and snippets load on interaction. Icons use window virtualization; the smaller
color catalog uses normal document flow for stable spacing. Search covers the
full catalog on both pages.

For a local production preview:

```sh
pnpm website start
```

For Vercel, set the project's Root Directory to `website` so it reads
`website/vercel.json`. The preview and snippet JSON files are cached for 7 days
in browsers and on Vercel's CDN. Since their URLs are stable, updated content can
remain in browser caches until that period expires; use versioned URLs when
updates need to appear immediately.

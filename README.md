# Shayan Askari — portfolio

An editorial-style, bilingual Persian and English portfolio for Shayan Askari, a computer engineering student, founder and lead developer at AITAZ, product builder, visual designer and technical writer. The site uses a hand-built TypeScript static generator, custom responsive CSS artwork, local project illustrations, dedicated project pages and native light/dark themes.

## Build

Install Node.js 22 or newer, run npm ci, then run npm run build. The generated website is written to dist/ and mirrored to the repository root for GitHub Pages.

## Preview and publish on Cloudflare Workers

Run npm run dev to test the static-asset Worker locally. wrangler.jsonc serves dist/ as Worker assets and includes a custom 404 page. Run npm run deploy after authenticating Wrangler with a Cloudflare account to publish it. No server-side runtime is required.

## Hosting

GitHub Pages serves the generated static files from the main branch root. Cloudflare Workers serves the same files from dist/ through its static-assets binding. Set SITE_URL to the final website address before building when a custom domain is ready.

## Content

Project pages summarize existing public project information and link to public overviews. Private implementation source is not copied into this repository. Writing, visual-design and student-project sections are ready for selected examples to be added later.

## Accessibility and assets

The site uses semantic HTML, keyboard-visible focus, reduced-motion support, responsive layouts and local WebP images. The portrait and project illustrations are existing AITAZ portfolio assets.

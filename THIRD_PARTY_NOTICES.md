# Third-party notices

table-kit is MIT-licensed (see [LICENSE](LICENSE)). It contains code derived from, and depends on, the projects below.

## Code derived from shadcn/ui

The files in `src/components/ui/` (`badge`, `button`, `checkbox`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `skeleton`, `table`) are adapted from [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT). The design-token names in `src/tokens.css` follow shadcn/ui's theming convention. The MIT license requires this notice to stay with copies of that code:

```text
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

If you copy those files into your own project, keep this notice (for example in your own third-party notices file).

## npm dependencies (not bundled in this repo)

You install these yourself; each keeps its own license.

| Package | License |
|---|---|
| [react](https://github.com/facebook/react), react-dom | MIT |
| [radix-ui](https://github.com/radix-ui/primitives) | MIT |
| [lucide-react](https://github.com/lucide-icons/lucide) | ISC |
| [class-variance-authority](https://github.com/joe-bell/cva) | Apache-2.0 |
| [clsx](https://github.com/lukeed/clsx) | MIT |
| [tailwind-merge](https://github.com/dcastil/tailwind-merge) | MIT |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) | MIT |

Dev-only (demo build): Vite, `@vitejs/plugin-react`, `vite-plugin-singlefile`, TypeScript.

Licenses above are the upstream projects' published licenses; check each package's own `LICENSE` in `node_modules` for the exact text and version you install.

## Data

All demo data is synthetic. Names, emails and amounts do not refer to real people or transactions.

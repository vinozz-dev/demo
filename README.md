# DevFlow

[![CI](https://github.com/vinozz-dev/demo/actions/workflows/ci.yml/badge.svg)](https://github.com/vinozz-dev/demo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg)](https://vite.dev/)

**DevFlow** is a modern, privacy-first **Developer Productivity Toolkit** that brings five essential everyday development utilities into one cohesive, keyboard-accessible web application.

Every transformation runs **100% locally inside your browser**. No payloads, tokens, or documents are ever transmitted over the network.

---

## Core Features

### 1. JSON Studio
- **Format & Prettify** with selectable indentation (`2 spaces`, `4 spaces`, or `Tab`) and optional recursive A–Z key sorting.
- **Validate** with live syntax diagnostics, pinpointing error **line and column numbers** along with an offending-line preview.
- **Minify** payloads to compact single-line JSON and measure exact UTF-8 byte savings.
- Inspect structural metadata (root type, key count, nesting depth, byte size) and copy output in one click.

### 2. UUID Generator
- Generate cryptographically random **RFC 4122 v4 UUIDs** using the browser's Web Crypto API (`crypto.randomUUID()` with `crypto.getRandomValues()` fallback).
- Create single UUIDs or batches from **1 to 100** using quick presets (`1`, `5`, `10`, `25`) or custom counts.
- Customize output formatting: **Uppercase / Lowercase**, **Hyphens / Compact**, and **Braces `{...}`**.
- Copy any individual UUID row or copy the entire batch as plain lines or a JSON array.

### 3. Base64 Codec
- Full **UTF-8 safe** encoding and decoding (`TextEncoder` / `TextDecoder`), supporting Unicode symbols and emojis cleanly.
- Toggle **URL-safe Base64** (`-` and `_`) and optional padding omission (`=`) for JWTs and URL parameters.
- Swap input/output modes in one click and receive clear validation alerts on malformed Base64 strings.

### 4. Markdown Live Preview
- Real-time **GitHub-Flavored Markdown** (headings, tables, fenced code blocks, blockquotes, lists) rendered locally via `marked`.
- Strict **XSS sanitization** via `DOMPurify` (strips scripts, unsafe URI schemes, and inline event handlers).
- Switch between **Split**, **Write**, and **Preview** views, insert snippets from the formatting toolbar, load built-in templates, copy Markdown/HTML, or export `.md` files.

### 5. Text Diff Checker
- Accurate **Longest Common Subsequence (LCS)** line comparison with prefix/suffix trimming.
- Intra-line **token-level highlights** pinpointing exact added or removed tokens on modified lines.
- Toggle **Split (side-by-side)** or **Unified** views, **Ignore whitespace**, **Ignore case**, and **Changes only** filtering, plus one-click **Copy Patch** and **Swap**.

### Workspace Experience
- **Dark Theme (default)** and **Light Theme** persisted locally.
- **Keyboard-first workflow**: `Ctrl+K` / `⌘K` opens the Quick Tool Switcher, and `Alt+1` through `Alt+6` jump directly between views.
- **Accessible & Responsive**: semantic landmarks, skip link, ARIA live announcements, focus rings, and collapsible mobile navigation drawer.

---

## Privacy Model

DevFlow is engineered for sensitive developer workflows (API payloads, configuration files, internal specs):

1. **Zero Server Processing:** All parsing, encoding, hashing/generation, Markdown rendering, and diffing run synchronously in browser JavaScript memory.
2. **Zero External APIs or Telemetry:** No third-party analytics, tracking pixels, external font requests, or remote calls occur at runtime.
3. **Minimal Local Storage:** Only your UI theme preference (`devflow:theme`) is persisted in `localStorage`. Inputs remain ephemeral in memory.

See [docs/PRIVACY.md](docs/PRIVACY.md) for the full privacy and security specification.

---

## Technology Stack

| Layer | Choice | Purpose |
| --- | --- | --- |
| UI Framework | React 19 + TypeScript 5.9 | Component architecture & strict static typing |
| Build Tool | Vite 8 | Fast HMR dev server and optimized production bundle |
| Styling | Modern CSS + Custom Properties | Theme tokens, responsive grid, accessible focus styles |
| Icons | `lucide-react` | Crisp tree-shaken vector icons |
| Markdown + Sanitization | `marked` + `dompurify` | GFM parsing with XSS protection |
| Testing | Vitest 5 + Testing Library + jsdom | Unit, utility, and component integration tests |
| Linting | ESLint 9 + `typescript-eslint` + `jsx-a11y` | Code quality, React hooks, and accessibility checks |
| CI/CD | GitHub Actions | Automated lint, typecheck, coverage tests, and build |

---

## Project Architecture

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/         # Bug report and feature request templates
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/ci.yml        # Automated CI pipeline (lint, typecheck, test:coverage, build)
├── docs/
│   └── PRIVACY.md              # Privacy & client-side security documentation
├── public/
│   └── favicon.svg             # DevFlow vector icon
└── src/
    ├── components/
    │   ├── layout/             # Sidebar, TopBar, PrivacyModal, CommandPalette
    │   └── ui/                 # Badge, Button, CopyButton, EmptyState, ToolHeader
    ├── hooks/                  # useTheme, useClipboard (+ unit tests)
    ├── styles/                 # CSS tokens (dark/light) & global responsive styles
    ├── tools/
    │   ├── dashboard/          # Workspace Overview dashboard
    │   ├── json/               # JSON Studio view & component tests
    │   ├── uuid/               # UUID Generator view & component tests
    │   ├── base64/             # Base64 Codec view & component tests
    │   ├── markdown/           # Markdown Live Preview view & component tests
    │   ├── diff/               # Text Diff Checker view & component tests
    │   └── registry.ts         # Central tool metadata & keyboard shortcut registry
    ├── types/                  # Shared TypeScript interfaces
    └── utils/                  # Pure, framework-free engines (json, uuid, base64, markdown, diff)
```

```mermaid
flowchart LR
  User["Developer Input (Browser)"] --> UI["React Tool Views (src/tools/*)"]
  UI --> Utils["Pure Client Engines (src/utils/*)"]
  Utils --> JSON["JSON Parser & Diagnostics"]
  Utils --> Crypto["Web Crypto UUID v4"]
  Utils --> Codec["UTF-8 Base64 Codec"]
  Utils --> MD["marked + DOMPurify"]
  Utils --> Diff["LCS Line & Token Diff"]
  JSON & Crypto & Codec & MD & Diff --> Output["Sanitized Local Output + Clipboard"]
```

---

## Installation & Local Development

### Prerequisites
- Node.js `>= 20` (tested on Node `22` in CI and Node `26` locally)
- npm `>= 10`

### Setup

```bash
git clone https://github.com/vinozz-dev/demo.git
cd demo
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Type-check and compile production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across TypeScript, React hooks, and JSX accessibility rules |
| `npm run typecheck` | Run strict TypeScript checking (`tsc -b --noEmit`) |
| `npm test` | Run Vitest unit and component test suite |
| `npm run test:coverage` | Run Vitest with V8 code coverage report |

---

## Usage Guide

1. **Switch Tools Quickly:** Use the left sidebar, dashboard cards, `Ctrl+K` / `⌘K` Quick Tool Switcher, or `Alt+1`–`Alt+6`.
2. **Switch Themes:** Click the **Light / Dark** button in the top bar; your choice is persisted locally.
3. **Inspect Privacy Guarantees:** Click **Local Only** in the top bar at any time to review DevFlow's zero-network policy.
4. **Copy & Export Safely:** Use built-in **Copy**, **Copy All**, **Copy Patch**, or **Export `.md`** actions; clipboard access uses the Async Clipboard API with a graceful fallback.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for development workflow, coding standards, testing requirements, and pull request guidelines.

## License

This project is licensed under the [MIT License](LICENSE).

# Contributing to DevFlow

Thank you for considering contributing to **DevFlow**! Every feature and fix should preserve DevFlow's core goals: high code quality, strong accessibility, strict TypeScript safety, and 100% client-side privacy.

## Development Workflow

1. **Fork or branch from `main`:**
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/your-feature-name
   ```
   Preferred branch prefixes:
   - `feat/` for new features
   - `fix/` for bug fixes
   - `ci/` for CI/CD and tooling improvements
   - `docs/` for documentation updates

2. **Install dependencies and run locally:**
   ```bash
   npm install
   npm run dev
   ```

3. **Keep logic pure and testable:**
   - Place transformation/parsing algorithms in `src/utils/` as pure TypeScript functions without React dependencies.
   - Place UI views in `src/tools/<tool-name>/` and reuse primitives in `src/components/ui/`.
   - Ensure all user inputs stay strictly in client-side memory — never add telemetry, remote API calls, or analytics.

4. **Write tests and verify all checks locally:**
   ```bash
   npm run lint
   npm run typecheck
   npm run test:coverage
   npm run build
   ```

5. **Commit using Conventional Commits:**
   - Examples: `feat: add YAML validator`, `fix: handle empty line in diff`, `test: expand json diagnostics coverage`, `docs: clarify privacy model`.

6. **Open a Pull Request:**
   - Target `main`.
   - Reference the relevant issue using `Closes #<issue-number>`.
   - Ensure GitHub Actions CI passes completely before requesting review or merging.

## Accessibility & Security Checklist

- Every interactive control must be keyboard-operable and have a clear accessible name.
- Form controls must have explicit `<label>` bindings (`htmlFor` + `id`).
- Any rendered HTML (such as Markdown output) must be sanitized through `DOMPurify`.
- Never commit secrets, tokens, or personal credentials.

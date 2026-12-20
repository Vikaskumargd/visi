# Visi Playground

Explore the local build of `visi-react` in a WebGL browser. Named setups stay in this browser on this origin. Opening a setup restarts timed feelings. Voice samples and one-off gestures are never recorded.

With Node.js 24, run from the repository root:

```sh
npm ci
npm run build
npm ci --prefix playground
npm run dev --prefix playground
```

Rebuild the library after changing its source. Run `npm test --prefix playground` for the setup and gesture tests, and `npm run build --prefix playground` to typecheck and create `playground/dist/`. Assets use relative URLs so the build works under a repository subpath.

## Code quality

Run these commands from `playground/`:

- `npm run lint` checks TypeScript and React with type-aware Oxlint and React Doctor. `npm run lint:fix` applies safe fixes.
- `npm run format:check` checks the TanStack formatting preset. `npm run format` writes the changes.

## Publish on GitHub Pages

Once the workflow is on the default branch, select **GitHub Actions** under **Settings → Pages → Build and deployment**. Run **Actions → Deploy playground → Run workflow** on the branch to publish. The deployment shows the resulting URL. This publishes to the repository's Pages site and replaces any previous site. Pushing commits alone does not deploy.

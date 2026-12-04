# Untitled Theme

[Untitled UI](<https://www.figma.com/file/5OtZ9gq2jAPCYkmVI2Dd8e/%E2%9D%96-PREVIEW-%E2%9D%96-Untitled-UI-%E2%80%93-PRO-VARIABLES-(v4.0)?type=design&mode=design&t=5D8GykVOy1OlJsxx-0>) icons and colors for [React](https://react.dev/), [Svelte](https://svelte.dev/) and [Solid](https://docs.solidjs.com/).

## Docs

- [@untitled-theme/colors](/packages/colors/README.md)
- [@untitled-theme/icons-react](/packages/icons-react/README.md)
- [@untitled-theme/icons-solid](/packages/icons-solid/README.md)
- [@untitled-theme/icons-svelte](/packages/icons-svelte/README.md)

## Releases

Use **Actions → Release → Run workflow** on `main`. For each package, choose
`skip`, `patch`, `minor`, or `major`. Multiple packages can be released together
with different bumps. There is no changelog or release-it dependency.

The workflow tests the scripts, builds and packs only the selected packages,
then pushes one version commit and a tag per package. A separate publish job
publishes those exact archives to npm. Nothing is published by local tests.

### One-time setup

1. Allow GitHub Actions to push commits to `main` and create package tags. Branch
   protection/rulesets must permit the release bot; the workflow never force-pushes
   or bypasses protection. If your rules require a PR, this direct-release flow
   must be allowed explicitly before use.
2. Create a GitHub environment named `npm`, restricted to `main`. Add yourself
   as its required reviewer if you want to approve publishing personally.
3. In **each npm package's Settings → Trusted publishing**, configure:
   - GitHub owner: `CalvoJohnPaul`
   - Repository: `untitled-theme`
   - Workflow filename: `release.yaml`
   - Environment: `npm`
   - Enable **Allow npm publish** (not only staged publishing).
   No npm token secret is needed. Newly created trusted publishers must complete
   their first successful publish within npm's validation window (currently 2 days).

Workflow files and logs remain visible to everyone who can access the repository.
Environment approval controls publishing, not visibility.

If publishing fails, choose **Re-run failed jobs**, not a new release run. The
prepared archives are retained for 7 days; retries skip versions already published
with identical archive integrity. The version commit/tags are created before npm
publishing and remain if publishing fails. A new run requests a new version bump.

## Manual deployment

Use **Actions → Deploy → Run workflow** on `main` to deploy production.
There is no preview deployment option. The workflow runs lint/tests, builds
the local React icon package, generates website assets, and uses `vercel build` followed by
`vercel deploy --prebuilt` so the website is not rebuilt on Vercel.

Add these GitHub repository or environment secrets:

- `VERCEL_TOKEN`: a Vercel access token scoped to the appropriate team/project.
- `VERCEL_ORG_ID`: the Vercel team/account ID.
- `VERCEL_PROJECT_ID`: the website's Vercel project ID.

The IDs can be found in the project's Vercel settings or `.vercel/project.json`
after linking locally. Keep Vercel's project Root Directory set to `website`.
For an approval gate, add a required reviewer to the GitHub `production`
environment and restrict that environment to `main`.

Adding this workflow does not disable Vercel's automatic Git deployments.

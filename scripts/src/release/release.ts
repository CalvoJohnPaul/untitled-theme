import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const packageIds = [
	'icons-react',
	'icons-solid',
	'icons-svelte',
	'colors',
] as const;
type PackageId = (typeof packageIds)[number];
type Bump = 'patch' | 'minor' | 'major';
export interface Release {
	id: PackageId;
	name: string;
	bump: Bump;
	previousVersion: string;
	version: string;
	tarball: string;
	integrity?: string;
}

export function bumpVersion(version: string, bump: Bump): string {
	if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
		throw new Error(
			`Expected a stable major.minor.patch version, received ${version}`,
		);
	}
	const parts = version.split('.').map(Number);
	const index = ['major', 'minor', 'patch'].indexOf(bump);
	if (index < 0) throw new Error(`Invalid release type: ${bump}`);
	parts[index]++;
	for (let i = index + 1; i < parts.length; i++) parts[i] = 0;
	if (!parts.every(Number.isSafeInteger))
		throw new Error('Version exceeds safe integer range');
	return parts.join('.');
}

export async function createReleasePlan(
	root: string,
	inputs: Record<string, unknown>,
): Promise<Release[]> {
	for (const id of Object.keys(inputs)) {
		if (!packageIds.includes(id as PackageId))
			throw new Error(`Unknown package: ${id}`);
	}
	const plan: Release[] = [];
	for (const id of packageIds) {
		const bump = inputs[id] ?? 'skip';
		if (bump === 'skip') continue;
		if (bump !== 'major' && bump !== 'minor' && bump !== 'patch') {
			throw new Error(`Invalid release type for ${id}`);
		}
		const manifest = JSON.parse(
			await fs.readFile(
				path.join(root, 'packages', id, 'package.json'),
				'utf8',
			),
		);
		const name = `@untitled-theme/${id}`;
		if (manifest.name !== name || manifest.private)
			throw new Error(`Cannot publish ${id}`);
		const version = bumpVersion(manifest.version, bump);
		plan.push({
			id,
			name,
			bump,
			previousVersion: manifest.version,
			version,
			tarball: `untitled-theme-${id}-${version}.tgz`,
		});
	}
	if (plan.length === 0)
		throw new Error('Select at least one package to release');
	return plan;
}

export async function writeVersions(root: string, plan: Release[]) {
	// Validate every manifest before writing any of them.
	const manifests = await Promise.all(
		plan.map(async (release) => {
			const filename = path.join(root, 'packages', release.id, 'package.json');
			const manifest = JSON.parse(await fs.readFile(filename, 'utf8'));
			if (
				manifest.name !== release.name ||
				manifest.version !== release.previousVersion
			) {
				throw new Error(`Manifest changed for ${release.name}`);
			}
			return {filename, manifest: {...manifest, version: release.version}};
		}),
	);
	await Promise.all(
		manifests.map(({filename, manifest}) =>
			fs.writeFile(filename, `${JSON.stringify(manifest, null, '\t')}\n`),
		),
	);
}

async function registryVersion(
	release: Release,
): Promise<{dist?: {integrity?: string}} | null> {
	const response = await fetch(
		`https://registry.npmjs.org/${encodeURIComponent(release.name)}/${release.version}`,
		{signal: AbortSignal.timeout(30_000)},
	);
	if (response.status === 404) return null;
	if (!response.ok)
		throw new Error(
			`npm registry returned ${response.status} for ${release.name}`,
		);
	return response.json() as Promise<{dist?: {integrity?: string}}>;
}

export function checkPublishedIntegrity(
	expected: string,
	published: string | undefined,
) {
	if (expected !== published)
		throw new Error('This npm version already exists with different contents');
}

function run(root: string, command: string, args: string[]) {
	execFileSync(command, args, {cwd: root, stdio: 'inherit'});
}

function output(root: string, command: string, args: string[]) {
	return execFileSync(command, args, {cwd: root, encoding: 'utf8'}).trim();
}

async function integrity(filename: string) {
	return `sha512-${createHash('sha512')
		.update(await fs.readFile(filename))
		.digest('base64')}`;
}

async function readPlan(directory: string): Promise<Release[]> {
	const plan: Release[] = JSON.parse(
		await fs.readFile(path.join(directory, 'plan.json'), 'utf8'),
	);
	if (!Array.isArray(plan) || !plan.length)
		throw new Error('Empty release plan');
	const ids = new Set();
	for (const release of plan) {
		if (
			!packageIds.includes(release.id) ||
			ids.has(release.id) ||
			release.name !== `@untitled-theme/${release.id}` ||
			release.version !== bumpVersion(release.previousVersion, release.bump) ||
			release.tarball !==
				`untitled-theme-${release.id}-${release.version}.tgz` ||
			!release.integrity
		)
			throw new Error('Invalid release plan');
		ids.add(release.id);
	}
	return plan;
}

async function prepare(root: string, directory: string) {
	const plan = await createReleasePlan(
		root,
		JSON.parse(process.env.RELEASE_INPUTS ?? '{}'),
	);
	for (const release of plan) {
		if (await registryVersion(release))
			throw new Error(`${release.name}@${release.version} already exists`);
	}
	const summary = [
		'## Selected releases',
		'',
		'| Package | Current | New |',
		'| --- | --- | --- |',
		...plan.map((r) => `| ${r.name} | ${r.previousVersion} | ${r.version} |`),
		'',
	].join('\n');
	console.log(summary);
	if (process.env.GITHUB_STEP_SUMMARY)
		await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
	await writeVersions(root, plan);
	run(root, 'pnpm', [
		'install',
		'--lockfile-only',
		'--ignore-scripts',
		'--offline',
	]);
	run(root, 'pnpm', [
		'exec',
		'turbo',
		'run',
		'build',
		'--force',
		...plan.map((r) => `--filter=${r.name}`),
	]);
	await fs.mkdir(directory, {recursive: true});
	for (const release of plan) {
		const packed = JSON.parse(
			output(path.join(root, 'packages', release.id), 'npm', [
				'pack',
				'--json',
				'--ignore-scripts',
				'--pack-destination',
				directory,
			]),
		)[0];
		if (
			packed.name !== release.name ||
			packed.version !== release.version ||
			packed.filename !== release.tarball ||
			!packed.files.some((file: {path: string}) =>
				file.path.startsWith('dist/'),
			)
		)
			throw new Error(`Invalid package archive for ${release.name}`);
		release.integrity = await integrity(path.join(directory, release.tarball));
	}
	await fs.writeFile(
		path.join(directory, 'plan.json'),
		`${JSON.stringify(plan, null, 2)}\n`,
	);
}

async function commit(root: string, directory: string) {
	if (
		process.env.GITHUB_ACTIONS !== 'true' ||
		process.env.GITHUB_REF !== 'refs/heads/main'
	) {
		throw new Error(
			'Release commits may only be pushed by the main-branch workflow',
		);
	}
	const plan = await readPlan(directory);
	run(root, 'git', ['config', 'user.name', 'github-actions[bot]']);
	run(root, 'git', [
		'config',
		'user.email',
		'41898282+github-actions[bot]@users.noreply.github.com',
	]);
	run(root, 'git', [
		'add',
		'--',
		...plan.map((r) => `packages/${r.id}/package.json`),
		'pnpm-lock.yaml',
	]);
	run(root, 'git', [
		'commit',
		'-m',
		`chore: release ${plan.map((r) => `${r.id}@${r.version}`).join(', ')}`,
	]);
	const tags = plan.map((r) => `${r.name}@${r.version}`);
	for (const tag of tags) run(root, 'git', ['tag', '-a', tag, '-m', tag]);
	run(root, 'git', [
		'push',
		'--atomic',
		'origin',
		'HEAD:refs/heads/main',
		...tags.map((tag) => `refs/tags/${tag}`),
	]);
	const sha = output(root, 'git', ['rev-parse', 'HEAD']);
	if (process.env.GITHUB_OUTPUT)
		await fs.appendFile(process.env.GITHUB_OUTPUT, `sha=${sha}\n`);
}

async function publish(root: string, directory: string) {
	if (
		process.env.GITHUB_ACTIONS !== 'true' ||
		process.env.GITHUB_REF !== 'refs/heads/main' ||
		!process.env.ACTIONS_ID_TOKEN_REQUEST_URL
	) {
		throw new Error(
			'Publishing requires GitHub Actions with npm trusted publishing',
		);
	}
	const plan = await readPlan(directory);
	const unpublished: Release[] = [];
	// Check all archives and existing versions before publishing any package.
	for (const release of plan) {
		const checksum = await integrity(path.join(directory, release.tarball));
		if (checksum !== release.integrity)
			throw new Error(`Archive integrity mismatch: ${release.name}`);
		const published = await registryVersion(release);
		if (published) {
			checkPublishedIntegrity(checksum, published.dist?.integrity);
			console.log(
				`Already published identical archive: ${release.name}@${release.version}`,
			);
		} else unpublished.push(release);
	}
	for (const release of unpublished) {
		run(root, 'npm', [
			'publish',
			path.join(directory, release.tarball),
			'--access',
			'public',
			'--tag',
			'latest',
			'--provenance',
			'--ignore-scripts',
		]);
	}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const root = fileURLToPath(new URL('../../../', import.meta.url));
	const [command, destination] = process.argv.slice(2);
	if (!destination) throw new Error('Expected an artifact directory');
	const directory = path.resolve(destination);
	if (command === 'prepare') await prepare(root, directory);
	else if (command === 'commit') await commit(root, directory);
	else if (command === 'publish') await publish(root, directory);
	else throw new Error('Expected prepare, commit, or publish');
}

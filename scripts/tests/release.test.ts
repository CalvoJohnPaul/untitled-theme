import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {
	bumpVersion,
	checkPublishedIntegrity,
	createReleasePlan,
	packageIds,
	writeVersions,
} from '../src/release/release.js';

let root: string;

beforeEach(async () => {
	root = await fs.mkdtemp(path.join(os.tmpdir(), 'untitled-release-'));
	for (const id of packageIds) {
		const directory = path.join(root, 'packages', id);
		await fs.mkdir(directory, {recursive: true});
		await fs.writeFile(
			path.join(directory, 'package.json'),
			JSON.stringify({
				name: `@untitled-theme/${id}`,
				version: id === 'colors' ? '0.6.1' : '0.14.1',
				scripts: {build: 'example-build'},
				peerDependencies: {example: '^1.0.0'},
			}),
		);
	}
});

afterEach(async () => {
	await fs.rm(root, {recursive: true, force: true});
});

describe('release versions', () => {
	it.each([
		['0.14.1', 'patch', '0.14.2'],
		['0.14.1', 'minor', '0.15.0'],
		['0.14.1', 'major', '1.0.0'],
		['1.9.9', 'patch', '1.9.10'],
		['1.9.9', 'minor', '1.10.0'],
		['1.9.9', 'major', '2.0.0'],
	] as const)('bumps %s with %s to %s', (version, bump, expected) => {
		expect(bumpVersion(version, bump)).toBe(expected);
	});

	it.each(['1.2', 'v1.2.3', '01.2.3', '1.2.3-beta.1', '1.2.3+build'])(
		'rejects unsupported versions: %s',
		(version) => {
			expect(() => bumpVersion(version, 'patch')).toThrow('stable');
		},
	);

	it('rejects unsafe version arithmetic', () => {
		expect(() => bumpVersion('9007199254740991.0.0', 'major')).toThrow(
			'safe integer',
		);
	});

	it.each(['skip', 'constructor', 'toString', 'patch; npm publish'])(
		'rejects invalid release types: %s',
		(bump) => {
			expect(() => bumpVersion('1.2.3', bump as never)).toThrow(
				'Invalid release type',
			);
		},
	);
});

describe('release selection', () => {
	it('plans independent bumps for multiple packages and skips the rest', async () => {
		const plan = await createReleasePlan(root, {
			'icons-react': 'major',
			'icons-svelte': 'skip',
			colors: 'patch',
		});
		expect(
			plan.map(({id, previousVersion, version, tarball}) => ({
				id,
				previousVersion,
				version,
				tarball,
			})),
		).toEqual([
			{
				id: 'icons-react',
				previousVersion: '0.14.1',
				version: '1.0.0',
				tarball: 'untitled-theme-icons-react-1.0.0.tgz',
			},
			{
				id: 'colors',
				previousVersion: '0.6.1',
				version: '0.6.2',
				tarball: 'untitled-theme-colors-0.6.2.tgz',
			},
		]);
		await writeVersions(root, plan);
		for (const id of packageIds) {
			const manifest = JSON.parse(
				await fs.readFile(
					path.join(root, 'packages', id, 'package.json'),
					'utf8',
				),
			);
			expect(manifest.version).toBe(
				id === 'icons-react' ? '1.0.0' : id === 'colors' ? '0.6.2' : '0.14.1',
			);
			expect(manifest.scripts).toEqual({build: 'example-build'});
			expect(manifest.peerDependencies).toEqual({example: '^1.0.0'});
		}
	});

	it('requires at least one package', async () => {
		await expect(createReleasePlan(root, {})).rejects.toThrow(
			'Select at least one',
		);
		await expect(
			createReleasePlan(
				root,
				Object.fromEntries(packageIds.map((id) => [id, 'skip'])),
			),
		).rejects.toThrow('Select at least one');
	});

	it('rejects unknown packages and arbitrary release commands', async () => {
		await expect(createReleasePlan(root, {website: 'patch'})).rejects.toThrow(
			'Unknown package',
		);
		await expect(
			createReleasePlan(root, {'icons-react': 'patch; npm publish'}),
		).rejects.toThrow('Invalid release type');
	});

	it('rejects private packages', async () => {
		await fs.writeFile(
			path.join(root, 'packages/colors/package.json'),
			JSON.stringify({
				name: '@untitled-theme/colors',
				version: '0.6.1',
				private: true,
			}),
		);
		await expect(createReleasePlan(root, {colors: 'patch'})).rejects.toThrow(
			'Cannot publish',
		);
	});

	it('validates all manifests before writing versions', async () => {
		const plan = await createReleasePlan(root, {
			'icons-react': 'patch',
			colors: 'minor',
		});
		await fs.writeFile(
			path.join(root, 'packages/colors/package.json'),
			JSON.stringify({
				name: '@untitled-theme/colors',
				version: '0.7.0',
			}),
		);
		await expect(writeVersions(root, plan)).rejects.toThrow('Manifest changed');
		const manifest = JSON.parse(
			await fs.readFile(
				path.join(root, 'packages/icons-react/package.json'),
				'utf8',
			),
		);
		expect(manifest.version).toBe('0.14.1');
	});
});

describe('release safety', () => {
	it('allows retries only for identical published archives', () => {
		expect(() =>
			checkPublishedIntegrity('sha512-same', 'sha512-same'),
		).not.toThrow();
		expect(() =>
			checkPublishedIntegrity('sha512-expected', 'sha512-other'),
		).toThrow('different contents');
		expect(() => checkPublishedIntegrity('sha512-expected', undefined)).toThrow(
			'different contents',
		);
	});

	it.each(['commit', 'publish'])(
		'refuses %s outside GitHub Actions',
		(command) => {
			const script = fileURLToPath(
				new URL('../src/release/release.ts', import.meta.url),
			);
			expect(() =>
				execFileSync(process.execPath, [script, command, root], {
					env: {...process.env, GITHUB_ACTIONS: 'false'},
					stdio: 'pipe',
				}),
			).toThrow(/main-branch workflow|GitHub Actions/);
		},
	);

	it.each(['commit', 'publish'])(
		'refuses %s from a non-main branch',
		(command) => {
			const script = fileURLToPath(
				new URL('../src/release/release.ts', import.meta.url),
			);
			expect(() =>
				execFileSync(process.execPath, [script, command, root], {
					env: {
						...process.env,
						GITHUB_ACTIONS: 'true',
						GITHUB_REF: 'refs/heads/feature',
						ACTIONS_ID_TOKEN_REQUEST_URL: 'https://example.test',
					},
					stdio: 'pipe',
				}),
			).toThrow(/main-branch workflow|GitHub Actions/);
		},
	);
});

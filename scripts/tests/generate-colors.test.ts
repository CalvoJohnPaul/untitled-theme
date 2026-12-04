import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

const context = vi.hoisted(() => ({root: ''}));
vi.mock('../src/utils/get-workspace-root.js', () => ({
	getWorkspaceRoot: () => context.root,
}));

const colors = {
	white: '#ffffff',
	transparent: 'transparent',
	brand: {50: '#f0f9ff', 500: '#0088ff'},
	gray: {900: '#111827'},
};

beforeEach(async () => {
	vi.resetModules();
	context.root = await fs.mkdtemp(path.join(os.tmpdir(), 'untitled-colors-'));
	await fs.mkdir(path.join(context.root, 'assets'));
	await fs.writeFile(
		path.join(context.root, 'assets/colors.json'),
		JSON.stringify(colors),
	);
});

afterEach(async () => {
	await fs.rm(context.root, {recursive: true, force: true});
});

async function readGenerated(relative: string) {
	const content = await fs.readFile(
		path.join(context.root, 'packages/colors/src', relative),
		'utf8',
	);
	const match = /^const colors = ([\s\S]+);\nexport default colors;$/.exec(
		content,
	);
	expect(match).not.toBeNull();
	return JSON.parse(match?.[1] ?? '{}');
}

describe('color generators', () => {
	it('generates core, Panda, CSS variables, and stylesheet outputs together', async () => {
		const {generateColors} = await import('../src/colors/generate-colors.js');
		const outdir = path.join(context.root, 'packages/colors/src');
		await fs.mkdir(outdir, {recursive: true});
		await fs.writeFile(path.join(outdir, 'stale.ts'), 'stale');
		await generateColors();

		expect(await fs.readdir(outdir)).not.toContain('stale.ts');
		expect(await readGenerated('index.ts')).toEqual(colors);
		expect(await readGenerated('panda/index.ts')).toEqual({
			white: {value: '#ffffff'},
			transparent: {value: 'transparent'},
			brand: {50: {value: '#f0f9ff'}, 500: {value: '#0088ff'}},
			gray: {900: {value: '#111827'}},
		});
		const variables = {
			'--colors-white': '#ffffff',
			'--colors-transparent': 'transparent',
			'--colors-brand-50': '#f0f9ff',
			'--colors-brand-500': '#0088ff',
			'--colors-gray-900': '#111827',
		};
		expect(await readGenerated('vars/index.ts')).toEqual(variables);
		const css = await fs.readFile(path.join(outdir, 'css/index.css'), 'utf8');
		expect(css).toMatch(/^:root \{\n/);
		for (const [name, value] of Object.entries(variables)) {
			expect(css).toContain(`${name}: ${value};`);
		}
		await generateColors();
		expect(await fs.readFile(path.join(outdir, 'css/index.css'), 'utf8')).toBe(
			css,
		);
	});

	it('supports empty palettes', async () => {
		await fs.writeFile(path.join(context.root, 'assets/colors.json'), '{}');
		const {generateColors} = await import('../src/colors/generate-colors.js');
		await generateColors();
		expect(await readGenerated('index.ts')).toEqual({});
		expect(await readGenerated('panda/index.ts')).toEqual({});
		expect(await readGenerated('vars/index.ts')).toEqual({});
	});

	it('rejects malformed palette JSON', async () => {
		await fs.writeFile(
			path.join(context.root, 'assets/colors.json'),
			'not json',
		);
		const {generateColorsCore} = await import(
			'../src/colors/generate-colors-core.js'
		);
		await expect(generateColorsCore()).rejects.toThrow(SyntaxError);
	});

	it('rejects missing palette assets', async () => {
		await fs.unlink(path.join(context.root, 'assets/colors.json'));
		const {generateColorsCore} = await import(
			'../src/colors/generate-colors-core.js'
		);
		await expect(generateColorsCore()).rejects.toThrow();
	});
});

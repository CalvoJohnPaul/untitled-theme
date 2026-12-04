import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

const context = vi.hoisted(() => ({root: ''}));
vi.mock('../src/utils/get-workspace-root.js', () => ({
	getWorkspaceRoot: () => context.root,
}));

const svg =
	'<svg width="24" height="24" viewBox="0 0 24 24"><path stroke-width="2" d="M2 2h20v20H2z"/></svg>';

beforeEach(async () => {
	vi.resetModules();
	context.root = await fs.mkdtemp(path.join(os.tmpdir(), 'untitled-icons-'));
	await fs.mkdir(path.join(context.root, 'assets/icons'), {recursive: true});
	await fs.writeFile(
		path.join(context.root, 'assets/icons/rocket-01.svg'),
		svg,
	);
	await fs.writeFile(path.join(context.root, 'assets/icons/arrow-up.svg'), svg);
	await fs.writeFile(
		path.join(context.root, 'assets/icons/README.md'),
		'not an icon',
	);
});

afterEach(async () => {
	await fs.rm(context.root, {recursive: true, force: true});
});

describe('icon generators', () => {
	it.each(['react', 'solid', 'svelte'] as const)(
		'generates %s icons and a named-export barrel in the flattened package',
		async (framework) => {
			const {generateIconsReact} = await import(
				'../src/icons/generate-icons-react.js'
			);
			const {generateIconsSolid} = await import(
				'../src/icons/generate-icons-solid.js'
			);
			const {generateIconsSvelte} = await import(
				'../src/icons/generate-icons-svelte.js'
			);
			const generate = {
				react: generateIconsReact,
				solid: generateIconsSolid,
				svelte: generateIconsSvelte,
			}[framework];
			const outdir = path.join(context.root, `packages/icons-${framework}/src`);
			await fs.mkdir(outdir, {recursive: true});
			await fs.writeFile(path.join(outdir, 'StaleIcon.tsx'), 'stale');
			await generate();

			const extension = framework === 'svelte' ? 'svelte' : 'tsx';
			expect((await fs.readdir(outdir)).sort()).toEqual(
				[
					`ArrowUpIcon.${extension}`,
					`Rocket01Icon.${extension}`,
					'index.ts',
				].sort(),
			);
			const component = await fs.readFile(
				path.join(outdir, `Rocket01Icon.${extension}`),
				'utf8',
			);
			const barrel = await fs.readFile(path.join(outdir, 'index.ts'), 'utf8');
			expect(barrel).toContain('default as Rocket01Icon');
			expect(barrel).toContain('default as ArrowUpIcon');
			expect(component).toContain('untitled-icon rocket-01-icon');
			expect(component).toContain('data:image/svg+xml;base64,');
			expect(component).not.toContain('%name%');
			expect(component).not.toContain('%html%');
			expect(component).toContain('stroke="currentColor"');

			if (framework === 'react') {
				// Keep the React 18-compatible ref API rather than React 19-only ref props.
				expect(component).toContain('React.forwardRef');
				expect(component).toContain('ref={ref}');
				expect(component).toContain('strokeWidth=');
				expect(component).toContain('className={cx(');
				expect(component).toContain('Rocket01Icon.displayName');
			} else if (framework === 'solid') {
				expect(component).toContain("from '@solidjs/web'");
				expect(component).toContain("omit(props, 'class')");
				expect(component).toContain('props.class');
				expect(component).toContain('{...others}');
			} else {
				expect(component).toContain('$bindable(null)');
				expect(component).toContain('$props()');
				expect(component).toContain('bind:this={ref}');
				expect(barrel).toContain('./Rocket01Icon.svelte');
			}

			// Running a generator twice must reproduce exactly the same output.
			await generate();
			expect(
				await fs.readFile(
					path.join(outdir, `Rocket01Icon.${extension}`),
					'utf8',
				),
			).toBe(component);
			expect(await fs.readFile(path.join(outdir, 'index.ts'), 'utf8')).toBe(
				barrel,
			);
		},
	);

	it('handles an empty icon directory', async () => {
		await fs.rm(path.join(context.root, 'assets/icons'), {recursive: true});
		await fs.mkdir(path.join(context.root, 'assets/icons'));
		const {generateIconsReact} = await import(
			'../src/icons/generate-icons-react.js'
		);
		await generateIconsReact();
		expect(
			await fs.readFile(
				path.join(context.root, 'packages/icons-react/src/index.ts'),
				'utf8',
			),
		).toBe('');
	});

	it('rejects invalid SVG input', async () => {
		await fs.writeFile(
			path.join(context.root, 'assets/icons/rocket-01.svg'),
			'<svg><broken',
		);
		const {generateIconsReact} = await import(
			'../src/icons/generate-icons-react.js'
		);
		await expect(generateIconsReact()).rejects.toThrow();
	});

	it('rejects missing icon assets instead of silently producing an empty package', async () => {
		await fs.rm(path.join(context.root, 'assets/icons'), {recursive: true});
		const {generateIconsReact} = await import(
			'../src/icons/generate-icons-react.js'
		);
		await expect(generateIconsReact()).rejects.toThrow();
	});
});

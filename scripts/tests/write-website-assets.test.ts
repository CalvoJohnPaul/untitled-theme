import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {afterEach, beforeEach, expect, it} from 'vitest';
import {writeWebsiteIconAssets} from '../src/icons/write-website-assets.js';

let root: string;
beforeEach(async () => {
	root = await fs.mkdtemp(path.join(os.tmpdir(), 'untitled-website-assets-'));
});
afterEach(async () => {
	await fs.rm(root, {recursive: true, force: true});
});

it('writes a names-only index, numbered preview pages, and complete snippet files', async () => {
	const options = {
		catalogFile: path.join(root, 'assets/icons-catalog.json'),
		snippetsDirectory: path.join(root, 'public/icon-snippets'),
		previewsDirectory: path.join(root, 'public/icon-previews'),
	};
	const snippets = {
		html: {raw: '<svg/>', html: '<pre>html</pre>'},
		react: {raw: 'React.forwardRef()', html: '<pre>react</pre>'},
		solid: {raw: 'SolidIcon()', html: '<pre>solid</pre>'},
		svelte: {raw: '$props()', html: '<pre>svelte</pre>'},
	};
	const icons = [
		{name: 'Rocket01Icon', html: '<svg/>', snippets},
		{name: 'ArrowUpIcon', html: '<svg/>', snippets},
	];
	await writeWebsiteIconAssets(icons, options);
	const catalog = JSON.parse(await fs.readFile(options.catalogFile, 'utf8'));
	expect(catalog.map(({name}: {name: string}) => name)).toEqual(
		icons.map(({name}) => name),
	);
	expect(catalog[0]).not.toHaveProperty('snippets');
	expect(catalog[0]).not.toHaveProperty('html');
	expect(catalog[0].page).toBe(1);
	expect(catalog[1].page).toBe(1);
	const previewFile = '1.json';
	expect(
		JSON.parse(
			await fs.readFile(
				path.join(options.previewsDirectory, previewFile),
				'utf8',
			),
		),
	).toEqual({
		Rocket01Icon: '<svg/>',
		ArrowUpIcon: '<svg/>',
	});
	expect(
		JSON.parse(
			await fs.readFile(
				path.join(options.snippetsDirectory, 'Rocket01Icon.json'),
				'utf8',
			),
		),
	).toEqual(snippets);
	expect((await fs.readdir(options.snippetsDirectory)).sort()).toEqual([
		'ArrowUpIcon.json',
		'Rocket01Icon.json',
	]);
	await writeWebsiteIconAssets(icons, options);
	expect(JSON.parse(await fs.readFile(options.catalogFile, 'utf8'))).toEqual(
		catalog,
	);

	// Removed icons must not remain in the deployable static assets.
	await writeWebsiteIconAssets(icons.slice(0, 1), options);
	expect(await fs.readdir(options.snippetsDirectory)).toEqual([
		'Rocket01Icon.json',
	]);
	expect(await fs.readdir(options.previewsDirectory)).toEqual([previewFile]);
	expect(
		JSON.parse(
			await fs.readFile(
				path.join(options.previewsDirectory, previewFile),
				'utf8',
			),
		),
	).toEqual({Rocket01Icon: '<svg/>'});
});

it('limits preview batches to 32 icons without losing the final partial batch', async () => {
	const options = {
		catalogFile: path.join(root, 'catalog.json'),
		snippetsDirectory: path.join(root, 'snippets'),
		previewsDirectory: path.join(root, 'previews'),
	};
	const icons = Array.from({length: 67}, (_, index) => ({
		name: `Test${index}Icon`,
		html: `<svg data-icon="${index}"/>`,
		snippets: {},
	}));
	await writeWebsiteIconAssets(icons, options);
	const files = await fs.readdir(options.previewsDirectory);
	expect(files.sort()).toEqual(['1.json', '2.json', '3.json']);
	const catalog = JSON.parse(await fs.readFile(options.catalogFile, 'utf8'));
	expect(catalog.map(({page}: {page: number}) => page)).toEqual(
		icons.map((_, index) => Math.floor(index / 32) + 1),
	);
	const batches = await Promise.all(
		files.map(
			async (file) =>
				JSON.parse(
					await fs.readFile(path.join(options.previewsDirectory, file), 'utf8'),
				) as Record<string, string>,
		),
	);
	expect(
		batches.map((batch) => Object.keys(batch).length).sort((a, b) => a - b),
	).toEqual([3, 32, 32]);
	expect(Object.assign({}, ...batches)).toEqual(
		Object.fromEntries(icons.map(({name, html}) => [name, html])),
	);
	await writeWebsiteIconAssets([], options);
	expect(JSON.parse(await fs.readFile(options.catalogFile, 'utf8'))).toEqual(
		[],
	);
	expect(await fs.readdir(options.previewsDirectory)).toEqual([]);
	expect(await fs.readdir(options.snippetsDirectory)).toEqual([]);
});

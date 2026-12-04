import fs from 'node:fs/promises';
import path from 'node:path';

export const PREVIEW_BATCH_SIZE = 32;

interface WebsiteIcon {
	name: string;
	html: string;
	snippets: unknown;
}

export async function writeWebsiteIconAssets(
	icons: WebsiteIcon[],
	options: {
		catalogFile: string;
		snippetsDirectory: string;
		previewsDirectory: string;
	},
) {
	await fs.mkdir(path.dirname(options.catalogFile), {recursive: true});
	await fs.rm(options.snippetsDirectory, {recursive: true, force: true});
	await fs.mkdir(options.snippetsDirectory, {recursive: true});
	await fs.rm(options.previewsDirectory, {recursive: true, force: true});
	await fs.mkdir(options.previewsDirectory, {recursive: true});
	const catalog: {name: string; page: number}[] = [];
	const previews: Promise<void>[] = [];
	for (let offset = 0; offset < icons.length; offset += PREVIEW_BATCH_SIZE) {
		const group = icons.slice(offset, offset + PREVIEW_BATCH_SIZE);
		const content = JSON.stringify(
			Object.fromEntries(group.map(({name, html}) => [name, html])),
		);
		const page = Math.floor(offset / PREVIEW_BATCH_SIZE) + 1;
		catalog.push(...group.map(({name}) => ({name, page})));
		previews.push(
			fs.writeFile(
				path.join(options.previewsDirectory, `${page}.json`),
				content,
				'utf8',
			),
		);
	}
	await Promise.all([
		...previews,
		...icons.map((icon) =>
			fs.writeFile(
				path.join(options.snippetsDirectory, `${icon.name}.json`),
				JSON.stringify(icon.snippets),
				'utf8',
			),
		),
	]);
	await fs.writeFile(options.catalogFile, JSON.stringify(catalog), 'utf8');
}

import icons from '@/assets/icons-catalog.json';
import type {Icon, IconIndexEntry} from '@/types';
import fs from 'node:fs/promises';
import path from 'node:path';

export function getIconIndex(): IconIndexEntry[] {
	return icons;
}

export async function getIcons(page: number): Promise<Icon[]> {
	if (!Number.isInteger(page) || page < 1) return [];
	try {
		const content = await fs.readFile(
			path.join(process.cwd(), 'public/icon-previews', `${page}.json`),
			'utf8',
		);
		const previews = JSON.parse(content) as Record<string, string>;
		return Object.entries(previews).map(([name, html]) => ({name, html}));
	} catch (error) {
		if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
			return [];
		throw error;
	}
}

export async function getIconsCount() {
	const array = getIconIndex();
	return array.length;
}

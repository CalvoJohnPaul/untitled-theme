/** biome-ignore-all lint/suspicious/noExplicitAny: "" */
import colors from '@/assets/colors.json';
import type {ColorPalette} from '@/types';
import {isPlainObject} from 'es-toolkit';

export async function getColors(page: number) {
	if (!Number.isInteger(page) || page < 1) return [];
	const pageSize = 32;
	return getAllColors().slice((page - 1) * pageSize, page * pageSize);
}

export async function getColorsCount() {
	const array = getAllColors();
	return array.length;
}

export function getAllColors() {
	const l: ColorPalette[] = [];

	function fn(o: Record<string, any>, p: string[] = []) {
		for (const k in o) {
			const v = o[k];

			if (isPlainObject(v)) {
				fn(v, [...p, k]);
			} else {
				const i =
					p.length <= 0
						? -1
						: l.findIndex((e) => e.parent?.join() === p.join());

				if (i >= 0) {
					l[i] = {
						...l[i],
						children: {
							...l[i].children,
							[k]: v,
						},
					};
				} else {
					l.push({
						parent: p,
						children: {[k]: v},
					});
				}
			}
		}
	}

	fn(colors);

	return l;
}

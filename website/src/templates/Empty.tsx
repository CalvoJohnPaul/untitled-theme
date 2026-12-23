'use client';

import {useSearchContext} from '@/context/SearchContext';
import {FaceSadIcon, LinkExternal02Icon} from '@untitled-theme/icons-react';

export function Empty({catalog}: {catalog: 'icons' | 'colors'}) {
	const [search, setSearch] = useSearchContext();
	const query = search.trim();
	const term = query.length > 48 ? `${query.slice(0, 48)}…` : query;

	return (
		<div className="flex flex-col items-center px-4 py-16 text-center sm:py-24">
			<div className="mb-5 grid size-14 place-items-center rounded-2xl bg-linear-to-br from-teal-500/15 to-blue-500/10 text-teal-700 dark:text-teal-300">
				<FaceSadIcon aria-hidden="true" className="size-7" />
			</div>
			<div role="status">
				<h2 className="font-heading text-lg text-olive-950 dark:text-white">
					No {catalog} found
				</h2>
				<p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-olive-600 [overflow-wrap:anywhere] dark:text-olive-300">
					No matches for “{term}”. Try a shorter search.
				</p>
			</div>
			<div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm font-medium">
				<button
					type="button"
					onClick={() => setSearch('')}
					className="rounded-full bg-olive-950 px-5 py-2.5 text-white hover:bg-olive-800 dark:bg-white dark:text-olive-950 dark:hover:bg-olive-200"
				>
					Show all {catalog}
				</button>
				<a
					href="https://github.com/CalvoJohnPaul/untitled-theme/issues/new"
					className="inline-flex items-center gap-1.5 text-teal-700 underline-offset-4 hover:underline dark:text-teal-300"
					target="_blank"
					rel="noopener noreferrer"
				>
					{catalog === 'icons' ? 'Request an icon' : 'Request a color'}
					<LinkExternal02Icon aria-hidden="true" className="size-4" />
				</a>
			</div>
		</div>
	);
}

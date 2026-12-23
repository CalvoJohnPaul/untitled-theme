'use client';

import {SearchProvider} from '@/context/SearchContext';
import {useState, type ReactNode} from 'react';
import {Searchbar} from './Searchbar';

export function Catalog({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	const [search, setSearch] = useState('');

	return (
		<SearchProvider value={[search, setSearch]}>
			<h1 className="mb-6 font-heading text-3xl text-olive-950 dark:text-white">
				{title}
			</h1>
			<Searchbar label={`Search ${title.toLowerCase()}`} />
			{children}
		</SearchProvider>
	);
}

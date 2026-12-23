'use client';

import {SearchProvider} from '@/context/SearchContext';
import {useState, type ReactNode} from 'react';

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
			<h1 className="mb-1 font-heading text-3xl text-olive-950 dark:text-white">
				{title}
			</h1>
			{children}
		</SearchProvider>
	);
}

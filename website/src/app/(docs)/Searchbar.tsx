'use client';

import {useSearchContext} from '@/context/SearchContext';
import {SearchLgIcon, XCloseIcon} from '@untitled-theme/icons-react';
import {type ReactNode, useRef} from 'react';

export function Searchbar({
	label,
	children,
}: {
	label: string;
	children?: ReactNode;
}) {
	const [search, setSearch] = useSearchContext();
	const input = useRef<HTMLInputElement>(null);

	return (
		<div className="sticky top-16 z-10 mb-2 bg-[Canvas] bg-fixed bg-no-repeat py-3 [background-image:var(--g)]">
			<div className="relative flex items-center gap-2 rounded-xl bg-linear-to-r from-[#d9f1ec] to-[#dfeafb] pr-4 dark:from-[#203431] dark:to-[#222e40]">
				<SearchLgIcon
					aria-hidden="true"
					className="pointer-events-none absolute left-4 size-5 text-teal-800 dark:text-teal-200"
				/>

				<input
					ref={input}
					value={search}
					onChange={(e) => {
						setSearch(e.target.value);
					}}
					placeholder={label}
					aria-label={label}
					className="h-13 min-w-0 flex-1 appearance-none bg-transparent pl-12 outline-none placeholder:text-slate-600 dark:placeholder:text-slate-300"
				/>

				{search.length > 0 && (
					<button
						type="button"
						className="p-3"
						aria-label="Clear search"
						onClick={() => {
							setSearch('');
							input.current?.focus();
						}}
					>
						<XCloseIcon className="size-4" />
					</button>
				)}
				{children}
			</div>
		</div>
	);
}

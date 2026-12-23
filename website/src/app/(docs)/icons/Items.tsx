'use client';

import {useSearchContext} from '@/context/SearchContext';
import {Empty} from '@/templates/Empty';
import {VirtualRows} from '@/templates/VirtualRows';
import type {IconIndexEntry} from '@/types';
import dynamic from 'next/dynamic';
import {useLayoutEffect, useRef, useState} from 'react';
import {Searchbar} from '../Searchbar';
import {seedIconPreviews, useIconPreviews} from './useIconPreviews';

const IconDialog = dynamic(() => import('./IconDialog'), {
	loading: () => <p role="status">Loading icon details…</p>,
});

function preloadDialog() {
	void import('./IconDialog').catch(() => {
		// Keep the grid usable if a speculative preload fails.
	});
}

export function Items({
	data,
	initialPreviews,
}: {
	data: IconIndexEntry[];
	initialPreviews: Record<string, string>;
}) {
	const [search] = useSearchContext();
	const [selected, setSelected] = useState<IconIndexEntry | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	const trigger = useRef<HTMLButtonElement | null>(null);
	const grid = useRef<HTMLDivElement>(null);
	const [layout, setLayout] = useState<{
		columns: number;
		rowHeight: number;
	} | null>(null);

	useLayoutEffect(() => {
		// Seed only in the browser, before the measured virtual rows mount.
		if (Object.keys(initialPreviews).length > 0) {
			seedIconPreviews(1, initialPreviews);
		}
		const element = grid.current;
		if (!element) return;
		const update = () => {
			const width = element.getBoundingClientRect().width;
			const gap = 8;
			const columns = Math.max(1, Math.floor((width + gap) / (68 + gap)));
			const rowHeight = (width + gap) / columns;
			setLayout((previous) =>
				previous?.columns === columns && previous.rowHeight === rowHeight
					? previous
					: {columns, rowHeight},
			);
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(element);
		return () => observer.disconnect();
	}, [initialPreviews]);

	const query = search.replace(/\s+/g, '').toLowerCase();
	const result = data.filter((icon) => icon.name.toLowerCase().includes(query));
	const selectIcon = (icon: IconIndexEntry, element: HTMLButtonElement) => {
		trigger.current = element;
		setSelected(icon);
		setDialogOpen(true);
	};

	return (
		<>
			<Searchbar label="Search icons">
				<span
					className="shrink-0 font-mono text-xs text-olive-600 dark:text-olive-400"
					role="status"
				>
					{result.length.toLocaleString('en-US')}{' '}
					{result.length === 1 ? 'icon' : 'icons'}
				</span>
			</Searchbar>
			<div ref={grid} tabIndex={-1}>
				{result.length === 0 ? (
					<Empty catalog="icons" />
				) : !layout ? (
					<div className="grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] gap-2">
						{result.slice(0, 84).map((icon) =>
							initialPreviews[icon.name] ? (
								<IconButton
									key={icon.name}
									icon={icon}
									html={initialPreviews[icon.name]}
									onSelect={selectIcon}
								/>
							) : (
								<div
									key={icon.name}
									aria-hidden="true"
									className="flex aspect-square items-center justify-center"
								>
									<span className="size-8 rounded bg-olive-100 motion-safe:animate-pulse dark:bg-olive-800" />
								</div>
							),
						)}
					</div>
				) : (
					<VirtualRows
						count={Math.ceil(result.length / layout.columns)}
						estimateSize={layout.rowHeight}
						getRowKey={(index) => result[index * layout.columns].name}
						resetKey={query}
					>
						{(index) => (
							<IconRow
								icons={result.slice(
									index * layout.columns,
									(index + 1) * layout.columns,
								)}
								columns={layout.columns}
								onSelect={selectIcon}
							/>
						)}
					</VirtualRows>
				)}
			</div>
			{selected && (
				<IconDialog
					key={selected.name}
					icon={selected}
					open={dialogOpen}
					onClose={() => setDialogOpen(false)}
					onExitComplete={() => {
						if (!dialogOpen) setSelected(null);
					}}
					finalFocusEl={() =>
						trigger.current?.isConnected ? trigger.current : grid.current
					}
				/>
			)}
		</>
	);
}

function IconRow({
	icons,
	columns,
	onSelect,
}: {
	icons: IconIndexEntry[];
	columns: number;
	onSelect: (icon: IconIndexEntry, element: HTMLButtonElement) => void;
}) {
	const {previews, error, retry} = useIconPreviews(
		icons.map((icon) => icon.page),
	);
	return (
		<div className="pb-2">
			{error && (
				<p role="status" className="mb-2 text-sm">
					Could not load previews.{' '}
					<button type="button" onClick={retry} className="underline">
						Try again
					</button>
				</p>
			)}
			<div
				className="grid gap-2"
				style={{gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`}}
			>
				{icons.map((icon) => (
					<IconButton
						key={icon.name}
						icon={icon}
						html={previews[icon.name]}
						onSelect={onSelect}
					/>
				))}
			</div>
		</div>
	);
}

function IconButton({
	icon,
	html,
	onSelect,
}: {
	icon: IconIndexEntry;
	html?: string;
	onSelect: (icon: IconIndexEntry, element: HTMLButtonElement) => void;
}) {
	const prepare = (button: HTMLButtonElement) => {
		preloadDialog();
		const rect = button.getBoundingClientRect();
		const center = rect.left + rect.width / 2;
		const inset = Math.min(window.innerWidth / 2, icon.name.length * 3.7 + 20);
		const offset =
			Math.max(inset, Math.min(center, window.innerWidth - inset)) - center;
		button.style.setProperty('--offset', `${offset}px`);
		button.style.setProperty(
			'--tip-top',
			rect.bottom + 38 > window.innerHeight ? '-2rem' : '100%',
		);
	};
	return (
		<button
			type="button"
			aria-label={icon.name}
			aria-haspopup="dialog"
			className="group relative flex aspect-square scroll-mt-40 items-center justify-center rounded-xl hover:bg-teal-500/10 hover:text-teal-700 focus-visible:bg-teal-500/10 focus-visible:outline-teal-500 dark:hover:text-teal-300 icon:size-7 icon:stroke-[1.75] motion-safe:transition-colors motion-safe:icon:transition-transform motion-safe:hover:icon:scale-110"
			onPointerEnter={(event) => prepare(event.currentTarget)}
			onFocus={(event) => prepare(event.currentTarget)}
			onClick={(event) => onSelect(icon, event.currentTarget)}
		>
			<span
				aria-hidden="true"
				className="pointer-events-none absolute top-(--tip-top) left-[calc(50%+var(--offset))] hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-olive-950 px-2 py-1 font-mono text-xs text-white shadow group-hover:block group-focus-visible:block dark:bg-olive-100 dark:text-olive-950"
			>
				{icon.name}
			</span>
			{html ? (
				<span aria-hidden="true" dangerouslySetInnerHTML={{__html: html}} />
			) : (
				<span
					aria-hidden="true"
					className="size-8 rounded bg-olive-100 motion-safe:animate-pulse dark:bg-olive-800"
				/>
			)}
		</button>
	);
}

'use client';

import {useSearchContext} from '@/context/SearchContext';
import {Empty} from '@/templates/Empty';
import {VirtualRows} from '@/templates/VirtualRows';
import type {IconIndexEntry} from '@/types';
import dynamic from 'next/dynamic';
import {useLayoutEffect, useRef, useState} from 'react';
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
			const columns =
				Number(getComputedStyle(element).getPropertyValue('--icon-columns')) ||
				6;
			const rowHeight =
				(element.getBoundingClientRect().width - (columns - 1) * 8) / columns +
				8;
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
			<p className="mb-3 text-sm" role="status">
				{result.length} icons found
			</p>
			<div
				ref={grid}
				tabIndex={-1}
				className="[--icon-columns:6] sm:[--icon-columns:8] md:[--icon-columns:10] lg:[--icon-columns:12] xl:[--icon-columns:14]"
			>
				{result.length === 0 ? (
					<Empty />
				) : !layout ? (
					<div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-14">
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
									className="flex aspect-square items-center justify-center rounded border p-2"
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
	return (
		<button
			type="button"
			aria-label={icon.name}
			aria-haspopup="dialog"
			className="icon:size-8 icon:stroke-[1.66667] flex aspect-square cursor-pointer items-center justify-center rounded border p-2 hover:bg-olive-50 dark:hover:bg-olive-800/10"
			onPointerEnter={preloadDialog}
			onFocus={preloadDialog}
			onClick={(event) => onSelect(icon, event.currentTarget)}
		>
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

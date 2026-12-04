'use client';

import {useWindowVirtualizer} from '@tanstack/react-virtual';
import {type ReactNode, useLayoutEffect, useRef, useState} from 'react';

interface VirtualRowsProps {
	count: number;
	estimateSize: number;
	getRowKey: (index: number) => string;
	children: (index: number) => ReactNode;
	resetKey: string;
}

export function VirtualRows({
	count,
	estimateSize,
	getRowKey,
	children,
	resetKey,
}: VirtualRowsProps) {
	'use no memo';

	// The virtualizer mutates a stable instance; its rows must be read on every render.
	const container = useRef<HTMLDivElement>(null);
	const [scrollMargin, setScrollMargin] = useState(0);
	const previousResetKey = useRef(resetKey);
	const virtualizer = useWindowVirtualizer({
		count,
		estimateSize: () => estimateSize,
		getItemKey: getRowKey,
		overscan: 3,
		scrollMargin,
		initialRect: {width: 0, height: 800},
	});

	useLayoutEffect(() => {
		const element = container.current;
		if (!element) return;
		const update = () => {
			setScrollMargin(element.getBoundingClientRect().top + window.scrollY);
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(element);
		window.addEventListener('resize', update);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', update);
		};
	}, []);

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new estimate invalidates measured row heights after responsive layout changes.
	useLayoutEffect(() => {
		// A filtered list starts at its first row, even after a deep scroll.
		if (
			previousResetKey.current !== resetKey &&
			window.scrollY > scrollMargin
		) {
			window.scrollTo({top: scrollMargin});
		}
		previousResetKey.current = resetKey;
		virtualizer.measure();
	}, [resetKey, scrollMargin, estimateSize, virtualizer]);

	return (
		<div
			ref={container}
			style={{
				height: virtualizer.getTotalSize(),
				position: 'relative',
				overflowAnchor: 'none',
			}}
		>
			{virtualizer.getVirtualItems().map((row) => (
				<div
					key={row.key}
					data-index={row.index}
					ref={virtualizer.measureElement}
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						transform: `translateY(${row.start - scrollMargin}px)`,
					}}
				>
					{children(row.index)}
				</div>
			))}
		</div>
	);
}

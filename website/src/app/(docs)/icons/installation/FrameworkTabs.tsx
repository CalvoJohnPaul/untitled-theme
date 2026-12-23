'use client';

import {Tabs} from '@ark-ui/react';
import type {ReactNode} from 'react';

export function FrameworkTabs({
	panels,
}: {
	panels: {name: string; content: ReactNode}[];
}) {
	return (
		<Tabs.Root defaultValue={panels[0].name}>
			<Tabs.List
				aria-label="Framework"
				className="relative flex gap-6 border-b"
			>
				{panels.map(({name}) => (
					<Tabs.Trigger
						key={name}
						value={name}
						className="py-2 font-medium ui-selected:text-teal-700 dark:ui-selected:text-teal-300"
					>
						{name}
					</Tabs.Trigger>
				))}
				<Tabs.Indicator className="pointer-events-none -bottom-px h-0.5 w-(--width) bg-teal-700 [--transition-duration:200ms] [--transition-timing-function:ease-out] motion-reduce:[--transition-duration:0ms] dark:bg-teal-300" />
			</Tabs.List>
			{panels.map(({name, content}) => (
				<Tabs.Content key={name} value={name} className="mt-6 space-y-5">
					{content}
				</Tabs.Content>
			))}
		</Tabs.Root>
	);
}

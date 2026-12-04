'use client';

import type {IconIndexEntry, IconSnippetEntries} from '@/types';
import {Clipboard, Dialog, Portal, Tabs} from '@ark-ui/react';
import {CheckIcon, Copy01Icon, XCloseIcon} from '@untitled-theme/icons-react';
import clsx from 'clsx';
import {useEffect, useState} from 'react';
import {useIconPreviews} from './useIconPreviews';

const snippetCache = new Map<string, IconSnippetEntries>();

export default function IconDialog({
	icon,
	open,
	onClose,
	onExitComplete,
	finalFocusEl,
}: {
	icon: IconIndexEntry;
	open: boolean;
	onClose: () => void;
	onExitComplete: () => void;
	finalFocusEl: () => HTMLElement | null;
}) {
	const {
		previews,
		error: previewError,
		retry: retryPreview,
	} = useIconPreviews([icon.page]);
	const [snippets, setSnippets] = useState<IconSnippetEntries | null>(
		() => snippetCache.get(icon.name) ?? null,
	);
	const [error, setError] = useState(false);
	const [attempt, setAttempt] = useState(0);
	// biome-ignore lint/correctness/useExhaustiveDependencies: attempt intentionally retries the same static URL after a failed request.
	useEffect(() => {
		if (snippetCache.has(icon.name)) return;
		const controller = new AbortController();
		let active = true;
		setError(false);
		fetch(`/icon-snippets/${icon.name}.json`, {signal: controller.signal})
			.then(async (response) => {
				if (!response.ok) throw new Error('Failed to load icon snippets');
				return response.json() as Promise<IconSnippetEntries>;
			})
			.then((data) => {
				if (!active) return;
				snippetCache.set(icon.name, data);
				setSnippets(data);
			})
			.catch(() => {
				if (active) setError(true);
			});
		return () => {
			active = false;
			controller.abort();
		};
	}, [icon.name, attempt]);
	const tabs = [
		{
			label: 'Html',
			value: 'Html',
			content: snippets?.html,
		},
		{
			label: 'React',
			value: 'React',
			content: snippets?.react,
		},
		{
			label: 'Svelte',
			value: 'Svelte',
			content: snippets?.svelte,
		},
		{
			label: 'Solid',
			value: 'Solid',
			content: snippets?.solid,
		},
	];

	return (
		<Dialog.Root
			open={open}
			lazyMount
			unmountOnExit
			onExitComplete={onExitComplete}
			onOpenChange={({open}) => {
				if (!open) onClose();
			}}
			finalFocusEl={finalFocusEl}
		>
			<Portal>
				<Dialog.Backdrop className="fixed inset-0 z-overlay ui-closed:animate-fade-out ui-open:animate-fade-in bg-olive-800/25 backdrop-blur-xs dark:bg-olive-800/10" />
				<Dialog.Positioner>
					<Dialog.Content className="fixed right-0 bottom-0 z-modal w-full ui-closed:animate-slide-down ui-open:animate-slide-up border-t bg-white p-4 md:p-6 lg:p-8 dark:bg-olive-900">
						<Dialog.Title className="sr-only">{icon.name}</Dialog.Title>
						<Dialog.CloseTrigger
							aria-label="Close icon details"
							className="absolute top-3 right-3 cursor-pointer p-1"
						>
							<XCloseIcon />
						</Dialog.CloseTrigger>

						<div className="w-full max-w-full lg:w-160 lg:max-w-160 [&_.shiki]:max-h-[50vh]">
							<div>
								{previews[icon.name] ? (
									<div
										className="w-fit rounded border p-3"
										dangerouslySetInnerHTML={{__html: previews[icon.name]}}
									/>
								) : (
									<div className="rounded border p-3" role="status">
										{previewError ? (
											<button type="button" onClick={retryPreview}>
												Retry preview
											</button>
										) : (
											'Loading preview…'
										)}
									</div>
								)}

								<div className="mt-5 flex max-h-dvh w-fit items-center gap-5 overflow-y-auto rounded bg-olive-100 px-3 py-2 dark:bg-olive-700/15">
									<code className="font-mono">&lt;{icon.name}&nbsp;/&gt;</code>
									<Clipboard.Root className="flex" value={`<${icon.name} />`}>
										<Clipboard.Trigger className="p-1">
											<Clipboard.Indicator
												copied={
													<CheckIcon className="size-5 text-emerald-500 dark:text-emerald-400" />
												}
											>
												<Copy01Icon className="size-5" />
											</Clipboard.Indicator>
										</Clipboard.Trigger>
									</Clipboard.Root>
								</div>

								{!snippets && (
									<div className="mt-5" role="status">
										{error ? (
											<>
												Could not load snippets.{' '}
												<button
													type="button"
													className="underline"
													onClick={() => setAttempt((value) => value + 1)}
												>
													Try again
												</button>
											</>
										) : (
											'Loading snippets…'
										)}
									</div>
								)}
								{snippets && (
									<Tabs.Root className="mt-5" defaultValue={tabs[0].value}>
										<Tabs.List className="flex gap-4">
											{tabs.map((tab) => (
												<Tabs.Trigger
													key={tab.value}
													value={tab.value}
													className="ui-selected:text-orange-600 dark:ui-selected:text-orange-400"
												>
													{tab.label}
												</Tabs.Trigger>
											))}
										</Tabs.List>

										{tabs.map((tab) => (
											<Tabs.Content
												key={tab.value}
												value={tab.value}
												className="relative mt-5 text-sm"
											>
												<Clipboard.Root
													value={tab.content?.raw ?? ''}
													className="absolute top-4 right-4 flex items-center justify-center rounded-lg p-0.5"
												>
													<Clipboard.Trigger className="p-0.5">
														<Clipboard.Indicator
															copied={
																<CheckIcon className="size-5 text-emerald-500 dark:text-emerald-400" />
															}
														>
															<Copy01Icon className="size-5" />
														</Clipboard.Indicator>
													</Clipboard.Trigger>
												</Clipboard.Root>

												<div
													className={clsx(
														'[&_.shiki]:p-4',
														'[&_.shiki]:h-full',
														'[&_.shiki]:rounded',
														'[&_.shiki]:overflow-auto',
														'[&_.shiki]:border',
														'[&_.shiki]:font-mono',
														'[&_.shiki]:bg-(--shiki-light-bg)',
														'[&_.shiki]:text-(--shiki-light)',
														'[&_.shiki]:dark:bg-(--shiki-dark-bg)',
														'[&_.shiki]:dark:text-(--shiki-dark)',
														'[&_.shiki_span]:bg-(--shiki-light-bg)',
														'[&_.shiki_span]:text-(--shiki-light)',
														'[&_.shiki_span]:dark:bg-(--shiki-dark-bg)',
														'[&_.shiki_span]:dark:text-(--shiki-dark)',
													)}
													dangerouslySetInnerHTML={{
														__html: tab.content?.html ?? '',
													}}
												/>
											</Tabs.Content>
										))}
									</Tabs.Root>
								)}
							</div>
						</div>
					</Dialog.Content>
				</Dialog.Positioner>
			</Portal>
		</Dialog.Root>
	);
}

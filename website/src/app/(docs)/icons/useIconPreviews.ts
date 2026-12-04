'use client';

import {useEffect, useState} from 'react';

type Previews = Record<string, string>;

const cache = new Map<number, Previews>();
const pending = new Map<number, Promise<Previews>>();
const listeners = new Map<number, Set<() => void>>();

export function seedIconPreviews(page: number, previews: Previews) {
	cache.set(page, previews);
	listeners.get(page)?.forEach((notify) => void notify());
}

export function loadIconPreviews(page: number): Promise<Previews> {
	const cached = cache.get(page);
	if (cached) return Promise.resolve(cached);
	const existing = pending.get(page);
	if (existing) return existing;
	const request = fetch(`/icon-previews/${page}.json`)
		.then(async (response) => {
			if (!response.ok) throw new Error('Could not load icon previews');
			return response.json() as Promise<Previews>;
		})
		.then((previews) => {
			pending.delete(page);
			seedIconPreviews(page, previews);
			return previews;
		})
		.catch((error: unknown) => {
			pending.delete(page);
			throw error;
		});
	pending.set(page, request);
	return request;
}

export function useIconPreviews(pages: number[]) {
	const batchKey = [...new Set(pages)].sort((a, b) => a - b).join(',');
	const [previews, setPreviews] = useState<Previews>(() =>
		Object.assign(
			{},
			...batchKey.split(',').map((page) => cache.get(Number(page))),
		),
	);
	const [error, setError] = useState(false);
	const [attempt, setAttempt] = useState(0);

	// Shared requests survive row unmounts; only the currently mounted row updates state.
	// biome-ignore lint/correctness/useExhaustiveDependencies: attempt explicitly retries a failed batch without changing its URL.
	useEffect(() => {
		let active = true;
		const keys = batchKey.split(',').filter(Boolean).map(Number);
		const onLoaded = () => {
			if (!active || !keys.every((key) => cache.has(key))) return;
			setPreviews(Object.assign({}, ...keys.map((key) => cache.get(key))));
			setError(false);
		};
		for (const key of keys) {
			const subscribers = listeners.get(key) ?? new Set();
			subscribers.add(onLoaded);
			listeners.set(key, subscribers);
		}
		setError(false);
		Promise.all(keys.map(loadIconPreviews))
			.then((groups) => {
				if (active) setPreviews(Object.assign({}, ...groups));
			})
			.catch(() => {
				if (active) setError(true);
			});
		return () => {
			active = false;
			for (const key of keys) {
				const subscribers = listeners.get(key);
				subscribers?.delete(onLoaded);
				if (subscribers?.size === 0) listeners.delete(key);
			}
		};
	}, [batchKey, attempt]);

	return {previews, error, retry: () => setAttempt((value) => value + 1)};
}

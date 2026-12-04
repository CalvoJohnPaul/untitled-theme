import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {generateIcons} from '../src/icons/generate-icons.js';

const generators = vi.hoisted(() => ({
	react: vi.fn(),
	solid: vi.fn(),
	svelte: vi.fn(),
}));
vi.mock('../src/icons/generate-icons-react.js', () => ({
	generateIconsReact: generators.react,
}));
vi.mock('../src/icons/generate-icons-solid.js', () => ({
	generateIconsSolid: generators.solid,
}));
vi.mock('../src/icons/generate-icons-svelte.js', () => ({
	generateIconsSvelte: generators.svelte,
}));

beforeEach(() => {
	vi.spyOn(console, 'log').mockImplementation(() => {});
	vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
	vi.resetAllMocks();
	vi.restoreAllMocks();
});

it('generates every framework without prompting when no flag is supplied', async () => {
	await generateIcons([]);
	for (const generate of Object.values(generators))
		expect(generate).toHaveBeenCalledOnce();
});

it('generates only the selected frameworks', async () => {
	await generateIcons(['-f', 'react', 'solid']);
	expect(generators.react).toHaveBeenCalledOnce();
	expect(generators.solid).toHaveBeenCalledOnce();
	expect(generators.svelte).not.toHaveBeenCalled();
});

it('supports the long framework option', async () => {
	await generateIcons(['--framework', 'svelte']);
	expect(generators.svelte).toHaveBeenCalledOnce();
	expect(generators.react).not.toHaveBeenCalled();
	expect(generators.solid).not.toHaveBeenCalled();
});

it('rejects invalid frameworks without invoking a generator', async () => {
	await expect(generateIcons(['-f', 'vue'])).rejects.toThrow();
	for (const generate of Object.values(generators))
		expect(generate).not.toHaveBeenCalled();
});

it('rejects an empty framework flag without invoking a generator', async () => {
	await expect(generateIcons(['-f'])).rejects.toThrow();
	for (const generate of Object.values(generators))
		expect(generate).not.toHaveBeenCalled();
});

it('propagates generation failures without logging success', async () => {
	generators.react.mockRejectedValueOnce(new Error('Invalid SVG'));
	await expect(generateIcons(['-f', 'react'])).rejects.toThrow('Invalid SVG');
	expect(console.log).not.toHaveBeenCalledWith('Icons generated.');
});

import {defineConfig} from 'tsdown';

export default defineConfig({
	entry: ['src/index.ts'],
	unbundle: true,
	format: ['esm', 'cjs'],
	platform: 'neutral',
	target: 'es2020',
	dts: true,
	sourcemap: true,
	report: false,
	deps: {
		neverBundle: [/^react(?:\/|$)/, /^react-dom(?:\/|$)/],
	},
});

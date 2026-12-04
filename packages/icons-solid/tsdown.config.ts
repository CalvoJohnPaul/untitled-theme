import {defineConfig} from 'tsdown';
import solid from 'unplugin-solid/rolldown';

export default defineConfig({
	entry: ['src/index.ts'],
	unbundle: true,
	format: ['esm', 'cjs'],
	platform: 'neutral',
	target: 'es2020',
	dts: true,
	sourcemap: true,
	report: false,
	plugins: [solid({hot: false})],
	deps: {
		neverBundle: [/^solid-js(?:\/|$)/, /^@solidjs\/web(?:\/|$)/],
	},
});

import {defineConfig} from 'tsdown';

export default defineConfig({
	entry: {
		index: 'src/index.ts',
		panda: 'src/panda/index.ts',
		vars: 'src/vars/index.ts',
	},
	format: ['esm', 'cjs'],
	platform: 'neutral',
	target: 'es2020',
	dts: true,
	sourcemap: true,
	copy: [{from: 'src/css/index.css', to: 'dist'}],
});

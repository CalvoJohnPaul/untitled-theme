import {execFileSync} from 'node:child_process';
import type {NextConfig} from 'next';
import {PHASE_DEVELOPMENT_SERVER} from 'next/constants';

export default async function nextConfig(phase: string): Promise<NextConfig> {
	if (phase === PHASE_DEVELOPMENT_SERVER) {
		const options = {cwd: __dirname, stdio: 'inherit'} as const;

		execFileSync(
			'pnpm',
			['exec', 'turbo', 'run', 'build', '--filter=@untitled-theme/icons-react'],
			options,
		);

		execFileSync(
			'pnpm',
			['--filter', '@untitled-theme/scripts', 'generate:website-assets'],
			options,
		);
	}

	return {
		output: 'export',
		trailingSlash: true,
		reactCompiler: true,
		turbopack: {
			rules: {
				'*.css': {
					loaders: ['@tailwindcss/turbopack'],
				},
			},
		},
		poweredByHeader: false,
	};
}

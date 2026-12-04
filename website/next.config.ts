import type {NextConfig} from 'next';

export default async function nextConfig(): Promise<NextConfig> {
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

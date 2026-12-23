import clsx from 'clsx';
import type {Metadata} from 'next';
import {ThemeProvider} from 'next-themes';
import {Geist, Geist_Mono, Rammetto_One} from 'next/font/google';
import type {WebSite, WithContext} from 'schema-dts';
import {siteName, siteUrl} from './seo';
import './globals.css';

const body = Geist({
	weight: ['400', '500', '600', '700'],
	style: 'normal',
	display: 'swap',
	subsets: ['latin'],
	variable: '--font-sans',
	preload: true,
	adjustFontFallback: true,
});

const heading = Rammetto_One({
	weight: '400',
	style: 'normal',
	display: 'swap',
	subsets: ['latin'],
	variable: '--font-heading',
	preload: true,
	adjustFontFallback: true,
});

const mono = Geist_Mono({
	weight: ['400', '500', '600', '700'],
	style: 'normal',
	display: 'swap',
	subsets: ['latin'],
	variable: '--font-mono',
	preload: true,
	adjustFontFallback: true,
});

const siteDescription =
	'Browse Untitled UI icons, copy SVGs, or install icon components for React, Svelte, and Solid.';
const author = {name: 'JP Calvo', url: 'https://jpcalvo.vercel.app'};

const website: WithContext<WebSite> = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	author: {'@type': 'Person', ...author},
	name: siteName,
	description: siteDescription,
	url: siteUrl,
};

export const metadata: Metadata = {
	title: {
		default: siteName,
		template: `%s | ${siteName}`,
	},
	description: siteDescription,
	applicationName: siteName,
	authors: [author],
	metadataBase: new URL(siteUrl),
	verification: {
		google: 'YBU87GjlKIWAHyFNy6ZXE802gBNhU2acCfQ-8s1tlQ0',
	},
};

export default function RootLayout({children}: {children: React.ReactNode}) {
	return (
		<html
			lang="en"
			className={clsx(
				body.variable,
				heading.variable,
				mono.variable,
				'scroll-smooth',
				'scheme-light',
				'dark:scheme-dark',
			)}
			suppressHydrationWarning
			data-scroll-behavior="smooth"
		>
			<body className="min-h-dvh font-sans text-olive-700 dark:text-olive-300">
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(website).replace(/</g, '\\u003c'),
					}}
				/>
				<ThemeProvider
					attribute="class"
					defaultTheme="dark"
					enableSystem={false}
					enableColorScheme={false}
					disableTransitionOnChange={false}
				>
					{children}
				</ThemeProvider>
			</body>
		</html>
	);
}

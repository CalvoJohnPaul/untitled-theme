import clsx from 'clsx';
import type {Metadata} from 'next';
import {ThemeProvider} from 'next-themes';
import {Geist, Geist_Mono, Rammetto_One} from 'next/font/google';
import type {WebSite} from 'schema-dts';
import './globals.css';
import {JsonLd} from 'react-schemaorg';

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

const siteName = 'Untitled Theme';
const siteDescription =
	'Browse Untitled UI icons, copy SVGs, or install icon components for React, Svelte, and Solid.';
const siteUrl = 'https://untitled-theme.xyz';
const ogImage = '/icons-opengraph-banner.png';

export const metadata: Metadata = {
	title: {
		default: siteName,
		template: `%s | ${siteName}`,
	},
	description: siteDescription,
	applicationName: siteName,
	metadataBase: new URL(siteUrl),
	alternates: {
		canonical: './',
	},
	openGraph: {
		title: siteName,
		description: siteDescription,
		url: '/',
		siteName,
		type: 'website',
		locale: 'en_US',
		images: [
			{
				url: ogImage,
				alt: `${siteName} preview image`,
			},
		],
	},
	twitter: {
		card: 'summary_large_image',
		title: siteName,
		description: siteDescription,
		images: [ogImage],
	},
	keywords: [
		'Untitled UI icons',
		'icon library',
		'SVG icons',
		'react icons',
		'svelte icons',
		'solid icons',
	],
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
				<JsonLd<WebSite>
					item={{
						'@context': 'https://schema.org',
						'@type': 'WebSite',
						name: siteName,
						description: siteDescription,
						url: siteUrl,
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

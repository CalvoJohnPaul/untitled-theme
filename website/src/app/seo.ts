import type {Metadata} from 'next';

export const siteName = 'Untitled Theme';
export const siteUrl = 'https://untitled-theme.xyz';

const pages = {
	'/': {
		banner: 'home',
		alt: 'Untitled UI icons for React, Svelte, and Solid',
		title: 'Untitled UI Icons for React, Svelte & Solid',
		description:
			'Browse the Untitled UI icon library. Copy SVGs directly into your project or install ready-to-use icon components for React, Svelte, and Solid.',
	},
	'/icons/': {
		banner: 'icons',
		alt: 'Icon library: search, preview, and copy SVGs',
		title: 'Search Untitled UI Icons and Copy SVGs',
		description:
			'Search Untitled UI icons by name, preview each icon, and copy SVG markup or code snippets for React, Svelte, and Solid.',
	},
	'/icons/installation/': {
		banner: 'installation',
		alt: 'Install icons for React, Svelte, and Solid',
		title: 'Install Untitled UI Icons for React, Svelte & Solid',
		description:
			'Install the Untitled UI icon package for your framework. Check version requirements, copy the npm command, and render your first icon with a code example.',
	},
	'/colors/': {
		banner: 'colors',
		alt: 'Untitled UI color palettes and design tokens',
		title: 'Untitled UI Color Palettes and Design Tokens',
		description:
			'Search Untitled UI color palettes, compare shades, and copy individual hex values or a complete palette of design tokens for your project.',
	},
};

export const pagePaths = Object.keys(pages);

export function pageMetadata(path: keyof typeof pages): Metadata {
	const {title, description, banner, alt} = pages[path];
	const image = {
		url: `/${banner}-opengraph-banner.png`,
		alt,
		width: 1200,
		height: 630,
	};

	return {
		title,
		description,
		alternates: {canonical: path},
		openGraph: {
			title,
			description,
			url: path,
			siteName,
			type: 'website',
			locale: 'en_US',
			images: [image],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: [image],
		},
	};
}

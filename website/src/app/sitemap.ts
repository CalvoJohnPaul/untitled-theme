import type {MetadataRoute} from 'next';
import {docsLinks} from './navigation';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
	const paths = docsLinks.map((link) => link.href);
	return ['', '/colors', ...paths].map((path) => ({
		url: `https://untitled-theme.xyz${path}`,
		lastModified: new Date(),
		changeFrequency: 'monthly',
		priority: path ? 0.8 : 1,
	}));
}

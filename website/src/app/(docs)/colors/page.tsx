import {getAllColors} from '@/utils/getColors';
import type {Metadata} from 'next';
import {Items} from './Items';
import {Catalog} from '../Catalog';

export const metadata: Metadata = {
	title: 'Colors',
	description: "Browse all of Untitled UI's color tokens.",
	alternates: {
		canonical: '/colors',
	},
	openGraph: {
		title: 'Untitled Theme Colors',
		description: "Browse all of Untitled UI's color tokens",
		images: '/icons-opengraph-banner.png',
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Untitled Theme Colors',
		description: "Browse all of Untitled UI's color tokens.",
		images: ['/icons-opengraph-banner.png'],
	},
};

export default function Page() {
	const colors = getAllColors();
	return (
		<Catalog title="Colors">
			<Items data={colors} />
		</Catalog>
	);
}

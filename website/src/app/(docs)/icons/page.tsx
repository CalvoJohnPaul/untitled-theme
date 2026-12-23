import {getIconIndex, getIcons} from '@/utils/getIcons';
import type {Metadata} from 'next';
import {Items} from './Items';
import {Catalog} from '../Catalog';

export const metadata: Metadata = {
	title: 'Icons',
	description: "Browse all of Untitled UI's icons.",
	alternates: {
		canonical: '/icons',
	},
	openGraph: {
		title: 'Untitled Theme Icons',
		description: "Browse all of Untitled UI's icons",
		images: '/icons-opengraph-banner.png',
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Untitled Theme Icons',
		description: "Browse all of Untitled UI's icons.",
		images: ['/icons-opengraph-banner.png'],
	},
};

export default async function Page() {
	const data = getIconIndex();
	const initialIcons = await getIcons(1);
	const initialPreviews = Object.fromEntries(
		initialIcons.map(({name, html}) => [name, html]),
	);
	return (
		<Catalog title="Icons">
			<Items data={data} initialPreviews={initialPreviews} />
		</Catalog>
	);
}

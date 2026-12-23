import {getIconIndex, getIcons} from '@/utils/getIcons';
import {pageMetadata} from '@/app/seo';
import {Items} from './Items';
import {Catalog} from '../Catalog';

export const metadata = pageMetadata('/icons/');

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

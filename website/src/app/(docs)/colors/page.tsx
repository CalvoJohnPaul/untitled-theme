import {getAllColors} from '@/utils/getColors';
import {pageMetadata} from '@/app/seo';
import {Items} from './Items';
import {Catalog} from '../Catalog';

export const metadata = pageMetadata('/colors/');

export default function Page() {
	const colors = getAllColors();
	return (
		<Catalog title="Colors">
			<Items data={colors} />
		</Catalog>
	);
}

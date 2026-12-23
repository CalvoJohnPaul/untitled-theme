import {getAllColors} from '@/utils/getColors';
import {pageMetadata} from '@/app/seo';
import {Items} from './Items';
import {Catalog} from '../Catalog';
import {Searchbar} from '../Searchbar';

export const metadata = pageMetadata('/colors/');

export default function Page() {
	const colors = getAllColors();
	return (
		<Catalog title="Colors">
			<Searchbar label="Search colors" />
			<Items data={colors} />
		</Catalog>
	);
}

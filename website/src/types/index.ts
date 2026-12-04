export interface ColorPalette {
	parent: string[];
	children: Record<string, string>;
}

export interface IconSnippetEntry {
	raw: string;
	html: string;
}

export interface IconSnippetEntries {
	html: IconSnippetEntry;
	react: IconSnippetEntry;
	solid: IconSnippetEntry;
	svelte: IconSnippetEntry;
}

export interface Icon {
	html: string;
	name: string;
}

export interface IconIndexEntry {
	name: string;
	page: number;
}

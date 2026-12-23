import {codeToHtml} from 'shiki';
import {version as react} from '../../../../../../packages/icons-react/package.json';
import {version as solid} from '../../../../../../packages/icons-solid/package.json';
import {version as svelte} from '../../../../../../packages/icons-svelte/package.json';
import {CopyButton} from '../../CopyButton';
import {FrameworkTabs} from './FrameworkTabs';

export const metadata = {
	title: 'Installation',
	description: 'Install and use Untitled UI icons in React, Svelte, or Solid.',
};

const frameworks = [
	{name: 'React', version: react, requires: 'React 18 or 19'},
	{name: 'Svelte', version: svelte, requires: 'Svelte 5'},
	{name: 'Solid', version: solid, requires: 'Solid 2 and @solidjs/web 2'},
];

export default function Page() {
	return (
		<article className="space-y-6">
			<h1 className="font-heading text-3xl text-olive-950 sm:text-4xl dark:text-white">
				Installation
			</h1>
			<p>
				Choose your framework and run the install command in your project
				directory.
			</p>
			<FrameworkTabs
				panels={frameworks.map(({name, version, requires}) => {
					const pkg = `@untitled-theme/icons-${name.toLowerCase()}`;
					const statement = `import {Rocket01Icon} from '${pkg}';`;
					const icon =
						'<Rocket01Icon width={24} height={24} aria-hidden="true" />';
					const example =
						name === 'Svelte'
							? `<script>
  ${statement}
</script>

<button type="button">
  ${icon}
  Launch
</button>`
							: `${statement}

export function LaunchButton() {
  return (
    <button type="button">
      ${icon}
      Launch
    </button>
  );
}`;
					return {
						name,
						content: (
							<>
								<p className="text-sm">
									<span className="mr-2 rounded-full bg-teal-500/10 px-2 py-1 font-mono text-xs text-teal-700 dark:text-teal-300">
										v{version}
									</span>{' '}
									Requires {requires}.
								</p>
								<Snippet
									label="install command"
									lang="bash"
									code={`npm install ${pkg}`}
								/>
								<h2 className="pt-3 font-semibold text-xl text-olive-950 dark:text-white">
									Usage
								</h2>
								<p>
									Import an icon by name and pass SVG attributes to control its
									size and appearance.
								</p>
								<Snippet
									label="usage example"
									lang={name === 'Svelte' ? 'svelte' : 'tsx'}
									code={example}
								/>
							</>
						),
					};
				})}
			/>
		</article>
	);
}

async function Snippet({
	code,
	lang,
	label,
}: {
	code: string;
	lang: 'bash' | 'svelte' | 'tsx';
	label: string;
}) {
	const html = await codeToHtml(code, {
		lang,
		themes: {light: 'vitesse-light', dark: 'vitesse-dark'},
		defaultColor: false,
	});
	return (
		<div className="overflow-hidden rounded-xl border text-sm">
			<div className="flex items-center justify-between border-b bg-olive-500/5 py-1 pr-2 pl-4 font-mono text-xs">
				{lang === 'bash' ? 'Terminal' : lang}
				<CopyButton code={code} label={label} />
			</div>
			<div
				className="[&_.shiki]:overflow-auto [&_.shiki]:whitespace-pre-wrap [&_.shiki]:bg-(--shiki-light-bg) [&_.shiki]:p-4 [&_.shiki]:leading-6 [&_.shiki]:[overflow-wrap:anywhere] [&_.shiki_span]:text-(--shiki-light) dark:[&_.shiki]:bg-(--shiki-dark-bg) dark:[&_.shiki_span]:text-(--shiki-dark)"
				dangerouslySetInnerHTML={{__html: html}}
			/>
		</div>
	);
}

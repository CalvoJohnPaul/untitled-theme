import {pageMetadata} from '@/app/seo';
import {getIconsCount} from '@/utils/getIcons';
import {
	ArrowRightIcon,
	Grid01Icon,
	HeartIcon,
} from '@untitled-theme/icons-react';
import Link from 'next/link';

export const metadata = pageMetadata('/');

export default async function Page() {
	const count = (await getIconsCount()).toLocaleString('en-US');
	return (
		<div className="flex min-h-dvh flex-col text-center">
			<main className="flex grow flex-col items-center justify-center px-5 py-10">
				<p className="rounded-full border border-teal-700/20 bg-teal-500/5 px-3 py-1.5 font-medium font-mono text-teal-800 text-xs dark:border-teal-300/20 dark:text-teal-300">
					@untitled-theme/icons-*
				</p>
				<h1 className="mt-7 font-heading text-[clamp(1.75rem,7.4vw,4.75rem)] text-olive-950 leading-[1.2] tracking-tight dark:text-white">
					<span className="bg-linear-to-r from-teal-700 via-cyan-700 to-blue-700 bg-clip-text text-transparent dark:from-emerald-300 dark:via-cyan-300 dark:to-blue-400">
						Untitled UI
					</span>{' '}
					icons
				</h1>
				<p className="mt-5 max-w-lg text-balance text-olive-600 leading-relaxed sm:text-lg dark:text-olive-300">
					Browse {count} icons. Copy any SVG or use it as a component in React,
					Svelte, or Solid.
				</p>
				<div className="mt-8 flex w-full max-w-xs flex-col gap-3 min-[480px]:max-w-none min-[480px]:flex-row min-[480px]:justify-center">
					<Link
						href="/icons/installation"
						className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-olive-950 px-6 font-semibold text-white transition-colors hover:bg-olive-800 focus-visible:outline-offset-4 dark:bg-white dark:text-olive-950 dark:hover:bg-olive-200"
					>
						Get started
						<ArrowRightIcon aria-hidden="true" className="size-5" />
					</Link>
					<Link
						href="/icons"
						className="inline-flex h-12 items-center justify-center gap-2 rounded-full border px-6 font-semibold text-olive-950 transition-colors hover:bg-olive-950/5 focus-visible:outline-offset-4 dark:text-white dark:hover:bg-white/10"
					>
						<Grid01Icon aria-hidden="true" className="size-5" />
						Browse icons
					</Link>
				</div>
			</main>
			<footer className="flex items-center justify-center gap-1 pb-7 text-olive-600 text-xs dark:text-olive-400">
				Made with{' '}
				<svg aria-hidden="true" className="absolute size-0">
					<defs>
						<linearGradient id="heart-gradient">
							<stop
								stopColor="currentColor"
								className="text-teal-700 dark:text-emerald-300"
							/>
							<stop
								offset="50%"
								stopColor="currentColor"
								className="text-cyan-700 dark:text-cyan-300"
							/>
							<stop
								offset="100%"
								stopColor="currentColor"
								className="text-blue-700 dark:text-blue-400"
							/>
						</linearGradient>
					</defs>
				</svg>
				<HeartIcon
					aria-hidden="true"
					stroke="url(#heart-gradient)"
					className="mx-0.5 size-3.5"
				/>
				<span className="sr-only">love</span> by{' '}
				<a
					href="https://jpcalvo.vercel.app"
					target="_blank"
					rel="noopener noreferrer"
					className="font-medium text-olive-900 underline-offset-4 hover:underline dark:text-olive-100"
				>
					JP Calvo
				</a>
			</footer>
		</div>
	);
}

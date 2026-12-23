'use client';

import {ClientOnly, Dialog, Portal, Swap} from '@ark-ui/react';
import {
	CloudMoonIcon,
	CloudSun01Icon,
	Menu04Icon,
	XCloseIcon,
} from '@untitled-theme/icons-react';
import {useTheme} from 'next-themes';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useState} from 'react';
import {docsLinks} from './navigation';

export function Navbar() {
	return (
		<header className="sticky top-0 z-sticky h-16 border-b bg-[Canvas] bg-fixed bg-no-repeat [background-image:var(--g)]">
			<div className="flex h-full items-center gap-4 px-5 lg:px-8">
				<Link
					href="/"
					className="mr-auto font-heading text-lg text-olive-950 dark:text-white"
				>
					UT
				</Link>
				<div className="hidden lg:block">
					<TopLinks />
				</div>
				<ClientOnly>
					<ThemeToggle />
				</ClientOnly>
				<MobileMenu />
			</div>
		</header>
	);
}

function TopLinks() {
	return (
		<nav
			aria-label="Main"
			className="flex gap-5 font-mono text-sm [&_a:hover]:underline [&_a]:underline-offset-4 [&_[aria-current]]:text-teal-700 dark:[&_[aria-current]]:text-teal-300"
		>
			<Link href="/">Home</Link>
			<Link href="/icons/installation" aria-current="location">
				Docs
			</Link>
			<a
				href="https://github.com/CalvoJohnPaul/untitled-theme"
				target="_blank"
				rel="noreferrer"
			>
				GitHub
			</a>
		</nav>
	);
}

export function Sidebar() {
	const path = usePathname().replace(/\/$/, '');
	return (
		<nav aria-label="Documentation" className="space-y-1 text-sm">
			{docsLinks.map((link) => (
				<Link
					key={link.href}
					href={link.href}
					aria-current={path === link.href ? 'page' : undefined}
					className="block rounded-lg px-3 py-2 hover:bg-olive-500/10 aria-page:bg-teal-500/10 aria-page:font-medium aria-page:text-teal-800 dark:aria-page:text-teal-300"
				>
					{link.label}
				</Link>
			))}
		</nav>
	);
}

function MobileMenu() {
	const [open, setOpen] = useState(false);
	return (
		<Dialog.Root
			lazyMount
			unmountOnExit
			open={open}
			onOpenChange={(e) => setOpen(e.open)}
		>
			<Dialog.Trigger aria-label="Open navigation" className="p-2 lg:hidden">
				<Menu04Icon />
			</Dialog.Trigger>
			<Portal>
				<Dialog.Backdrop className="fixed inset-0 z-overlay bg-black/30 backdrop-blur-xs motion-safe:ui-open:animate-[fade-in_240ms_ease-out] motion-safe:ui-closed:animate-[fade-out_180ms_ease-in_forwards]" />
				<Dialog.Positioner>
					<Dialog.Content
						className="fixed inset-y-0 left-0 z-modal w-72 max-w-[90vw] overflow-y-auto bg-white p-5 motion-safe:ui-open:animate-drawer-in motion-safe:ui-closed:animate-drawer-out dark:bg-olive-950"
						onClick={(e) => {
							if (e.target instanceof Element && e.target.closest('a'))
								setOpen(false);
						}}
					>
						<div className="mb-2 flex justify-end">
							<Dialog.Title className="sr-only">Navigation</Dialog.Title>
							<Dialog.CloseTrigger
								aria-label="Close navigation"
								className="p-2"
							>
								<XCloseIcon className="size-5" />
							</Dialog.CloseTrigger>
						</div>
						<Sidebar />
					</Dialog.Content>
				</Dialog.Positioner>
			</Portal>
		</Dialog.Root>
	);
}

function ThemeToggle() {
	const {resolvedTheme, setTheme} = useTheme();
	const dark = resolvedTheme === 'dark';
	return (
		<button
			type="button"
			aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}
			onClick={() => setTheme(dark ? 'light' : 'dark')}
			className="grid p-2 hover:text-olive-950 dark:hover:text-white"
		>
			<Swap.Root swap={dark} aria-hidden="true" className="size-5">
				<Swap.Indicator
					type="on"
					className="motion-safe:ui-open:animate-theme-in motion-safe:ui-closed:animate-theme-out"
				>
					<CloudSun01Icon className="size-5" />
				</Swap.Indicator>
				<Swap.Indicator
					type="off"
					className="motion-safe:ui-open:animate-theme-in motion-safe:ui-closed:animate-theme-out"
				>
					<CloudMoonIcon className="size-5" />
				</Swap.Indicator>
			</Swap.Root>
		</button>
	);
}

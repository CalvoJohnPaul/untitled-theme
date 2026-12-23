import {Navbar, Sidebar} from '../Navbar';

export default function RootLayout({children}: {children: React.ReactNode}) {
	return (
		<>
			<Navbar />
			<div className="flex min-h-[calc(100dvh-4rem)] gap-10 px-5 lg:px-8">
				<aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-56 shrink-0 overflow-y-auto border-r py-9 pr-5 lg:block">
					<Sidebar />
				</aside>
				<main className="min-w-0 grow py-8 lg:py-10">{children}</main>
			</div>
		</>
	);
}

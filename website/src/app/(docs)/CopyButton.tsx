'use client';

import {Clipboard} from '@ark-ui/react';
import {CheckIcon, Copy01Icon} from '@untitled-theme/icons-react';

export function CopyButton({code, label}: {code: string; label: string}) {
	return (
		<Clipboard.Root value={code}>
			<Clipboard.Trigger
				aria-label={`Copy ${label}`}
				className="rounded-md p-2 hover:bg-olive-500/10"
			>
				<Clipboard.Indicator
					copied={<CheckIcon className="size-4 text-emerald-500" />}
				>
					<Copy01Icon className="size-4" />
				</Clipboard.Indicator>
			</Clipboard.Trigger>
		</Clipboard.Root>
	);
}

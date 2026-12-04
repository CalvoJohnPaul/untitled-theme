#!/usr/bin/env node
import {fileURLToPath} from 'node:url';
import yargs from 'yargs';
import {hideBin} from 'yargs/helpers';
import {generateIconsReact} from './generate-icons-react.js';
import {generateIconsSolid} from './generate-icons-solid.js';
import {generateIconsSvelte} from './generate-icons-svelte.js';

const REACT = 'react';
const SVELTE = 'svelte';
const SOLID = 'solid';

export async function generateIcons(args = hideBin(process.argv)) {
	const argv = await yargs(args)
		.exitProcess(false)
		.option('framework', {
			type: 'array',
			alias: 'f',
			choices: [REACT, SVELTE, SOLID],
			requiresArg: true,
		})
		.check((argv) => {
			if (argv.framework && argv.framework.length === 0) {
				throw new Error('Select at least one framework with --framework.');
			}
			return true;
		})
		.parse();

	const selectedFrameworks = argv.framework ?? [REACT, SVELTE, SOLID];
	console.log(`Generating icons: ${selectedFrameworks.join(', ')}`);

	const promises: Promise<void>[] = [];

	if (selectedFrameworks.includes(REACT)) promises.push(generateIconsReact());
	if (selectedFrameworks.includes(SVELTE)) promises.push(generateIconsSvelte());
	if (selectedFrameworks.includes(SOLID)) promises.push(generateIconsSolid());

	await Promise.all(promises);
	console.log('Icons generated.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	try {
		await generateIcons();
	} catch (error) {
		console.error(
			'Icon generation failed:',
			error instanceof Error ? error.message : String(error),
		);
		process.exitCode = 1;
	}
}

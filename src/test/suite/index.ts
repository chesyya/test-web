/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Theia Contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as path from 'path';
import Mocha from 'mocha';

export function run(): Promise<void> {
	// Create the mocha test
	const mocha = new Mocha({
		ui: 'tdd',
		color: true,
		timeout: 60000, // 60 seconds timeout for each test
		reporter: 'spec'
	});

	const testsRoot = path.resolve(__dirname, '..');

	return new Promise((c, e) => {
		const testFiles = new Array<string>();
		const addFile = (file: string) => testFiles.push(file);

		try {
			// Add test files
			addFile(path.resolve(testsRoot, 'suite', 'extension.test.js'));
			
			// Add files to the test suite
			testFiles.forEach(f => mocha.addFile(f));

			try {
				// Run the mocha test
				mocha.run(failures => {
					if (failures > 0) {
						e(new Error(`${failures} tests failed.`));
					} else {
						c();
					}
				});
			} catch (err) {
				console.error(err);
				e(err);
			}
		} catch (err) {
			console.error('Error setting up tests:', err);
			e(err);
		}
	});
}

// Support for browser environment
if (typeof window !== 'undefined') {
	// Browser environment - expose functions globally
	(window as any).runTests = run;
	
	// Automatically run tests when loaded in browser
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', () => {
			setTimeout(run, 100);
		});
	} else {
		setTimeout(run, 100);
	}
}
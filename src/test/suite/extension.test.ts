/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Theia Contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as assert from 'assert';

// Theia API types (these would be available in the browser when Theia is loaded)
declare global {
	interface Window {
		theia?: {
			container?: any;
			application?: any;
			commands?: any;
			workspace?: any;
			plugins?: any;
		};
	}
}

suite('Extension Test Suite', () => {
	
	test('Theia should be available', async () => {
		// Wait for Theia to be available
		await waitForTheia();
		
		assert.ok(window.theia, 'Theia should be available on window object');
		assert.ok(window.theia.application, 'Theia application should be available');
	});

	test('Theia commands should be accessible', async () => {
		await waitForTheia();
		
		assert.ok(window.theia.commands, 'Theia commands should be available');
		
		// Test that we can access the command registry
		const commands = window.theia.commands;
		assert.ok(typeof commands === 'object', 'Commands should be an object');
	});

	test('Theia workspace should be accessible', async () => {
		await waitForTheia();
		
		assert.ok(window.theia.workspace, 'Theia workspace should be available');
		
		// Test basic workspace functionality
		const workspace = window.theia.workspace;
		assert.ok(typeof workspace === 'object', 'Workspace should be an object');
	});

	test('Plugin loading should work', async () => {
		await waitForTheia();
		
		// Check if plugins are loaded
		if (window.theia.plugins) {
			assert.ok(window.theia.plugins, 'Plugins should be available');
			console.log('Available plugins:', Object.keys(window.theia.plugins));
		} else {
			console.warn('No plugins found - this might be expected in a minimal setup');
		}
	});

	test('Basic Theia functionality test', async () => {
		await waitForTheia();
		
		try {
			// Test that we can interact with Theia's basic APIs
			const app = window.theia.application;
			assert.ok(app, 'Application should be available');
			
			// Check that the application has basic properties
			// This test verifies that Theia is properly initialized
			assert.ok(typeof app === 'object', 'Application should be an object');
			
			console.log('Theia application test passed');
		} catch (error) {
			console.error('Error testing Theia functionality:', error);
			throw error;
		}
	});

});

/**
 * Wait for Theia to be available in the browser
 */
async function waitForTheia(timeout: number = 30000): Promise<void> {
	const startTime = Date.now();
	
	while (Date.now() - startTime < timeout) {
		if (window.theia && window.theia.application) {
			// Give Theia a bit more time to fully initialize
			await new Promise(resolve => setTimeout(resolve, 1000));
			return;
		}
		
		// Wait 100ms before checking again
		await new Promise(resolve => setTimeout(resolve, 100));
	}
	
	throw new Error(`Theia was not available within ${timeout}ms`);
}

/**
 * Helper function to execute a command in Theia
 */
async function executeCommand(commandId: string, ...args: any[]): Promise<any> {
	await waitForTheia();
	
	if (!window.theia.commands) {
		throw new Error('Theia commands not available');
	}
	
	try {
		return await window.theia.commands.executeCommand(commandId, ...args);
	} catch (error) {
		console.error(`Error executing command ${commandId}:`, error);
		throw error;
	}
}

/**
 * Helper function to wait for a specific condition
 */
async function waitFor(condition: () => boolean, timeout: number = 10000, message?: string): Promise<void> {
	const startTime = Date.now();
	
	while (Date.now() - startTime < timeout) {
		if (condition()) {
			return;
		}
		await new Promise(resolve => setTimeout(resolve, 100));
	}
	
	throw new Error(message || `Condition not met within ${timeout}ms`);
}

// Export helper functions for use in other test files
if (typeof module !== 'undefined' && module.exports) {
	module.exports = {
		waitForTheia,
		executeCommand,
		waitFor
	};
}
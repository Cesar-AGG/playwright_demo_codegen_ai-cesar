import { FullConfig } from '@playwright/test';
import fs from 'fs';

// This globalSetup runs once before the test workers start.
// We use it to create any artifacts or configuration needed for tracing.
// Note: do NOT use test fixtures or the `test` object here. This file
// runs in Node.js before Playwright workers are spawned.
export default async function globalSetup(config: FullConfig) {
    // ensure test-results directory exists for storing traces and artifacts
    try {
        if (!fs.existsSync('test-results')) fs.mkdirSync('test-results');
    } catch (err) {
        // ignore errors creating the folder; tests may still run and Playwright will write output
        console.warn('Could not create test-results directory:', (err as Error).message);
    }

    // Optionally, we could generate tokens or seed test data here and write to files
    // so tests can pick them up. For tracing we don't need to do more at global setup.
}
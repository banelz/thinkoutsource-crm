
/**
 * Passenger ESM Bridge
 * This file is required by Phusion Passenger as a CommonJS module.
 * It uses dynamic import() to load the main ESM application.
 */

async function startApp() {
    try {
        await import('./index.js');
    } catch (err) {
        console.error('Failed to start ESM application via Passenger bridge:', err);
        process.exit(1);
    }
}

startApp();

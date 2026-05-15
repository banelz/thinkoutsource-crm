/**
 * Centralized API configuration.
 * All API calls should use `getApiUrl()` or `apiFetch()` from here.
 */

const PROD_API_URL = 'https://api.crm.thinkoutsource.co.za';
const DEV_API_URL = 'http://localhost:5001';

/**
 * Returns the correct API base URL for the current environment.
 */
export function getApiUrl(): string {
    return window.location.hostname === 'localhost' ? DEV_API_URL : PROD_API_URL;
}

/**
 * Authenticated fetch wrapper.
 * Automatically prepends the API base URL for relative paths,
 * and attaches the Bearer token from localStorage.
 */
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
    const token = localStorage.getItem('to_token');
    const baseUrl = getApiUrl();
    const fullPath = path.startsWith('http') ? path : `${baseUrl}${path}`;

    return fetch(fullPath, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
    });
}

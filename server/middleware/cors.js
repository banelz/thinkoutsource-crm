
export const corsMiddleware = (req, res, next) => {
    const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:5173',
        'https://crm.thinkoutsource.co.za',
        'http://crm.thinkoutsource.co.za',
        process.env.FRONTEND_URL
    ].filter(Boolean);

    const origin = req.headers.origin;

    if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
    }

    // Vary: Origin tells CDNs/proxies to cache separately per origin
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Authorization, Accept, Origin');
    // Cache preflight result for 24 hours to reduce round-trips
    res.setHeader('Access-Control-Max-Age', '86400');

    // Handle preflight — 204 No Content is the correct status for OPTIONS preflight
    if (req.method === 'OPTIONS') {
        return res.status(204).end();
    }

    next();
};

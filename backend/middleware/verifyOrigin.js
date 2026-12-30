const allowedOrigins = [
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:5502',
    'http://127.0.0.1:5502',
    'https://brushcleann.netlify.app'
];

const verifyOrigin = (req, res, next) => {
    const origin = req.get('Origin');

    if (!origin || !allowedOrigins.includes(origin)) {
        return res.status(403).json({
            success: false,
            message: 'Request from an unauthorised origin.'
        });
    }

    next();
};

module.exports = verifyOrigin;
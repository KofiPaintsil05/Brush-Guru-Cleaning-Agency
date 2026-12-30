const jwt = require('jsonwebtoken');

const authenticateUser = (req, res, next) => {
    try {
        // Get token from browser cookie
        const token = req.cookies?.bg_token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please log in.'
            });
        }

        // Verify authentication token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Attach user information to request
        req.user = {
            id: decoded.userId,
            role: decoded.role
        };

        // Continue to the requested route
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired authentication token.'
        });
    }
};

module.exports = authenticateUser;
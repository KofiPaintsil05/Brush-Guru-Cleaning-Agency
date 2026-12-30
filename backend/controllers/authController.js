const bcrypt = require('bcryptjs');
const db = require('../config/db');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    try {
        const { full_name, email, phone, password } = req.body;

        // Check required fields and their data types
        if (
            typeof full_name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Full name, email and password are required.'
            });
        }

        // Clean customer information
        const cleanName = full_name.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Validate name
        if (cleanName.length === 0 || cleanName.length > 150) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid name.'
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail) || cleanEmail.length > 150) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.'
            });
        }

        // Validate optional phone number
        let cleanPhone = null;

        if (phone !== undefined && phone !== null && phone !== '') {
            if (typeof phone !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid phone number.'
                });
            }

            cleanPhone = phone.trim();

            if (cleanPhone.length === 0 || cleanPhone.length > 20) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid phone number.'
                });
            }
        }

        // Validate password
        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters and no more than 72 bytes.'
            });
        }

        // Hash password before saving it
        const saltRounds = 12;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Save customer in database
        const [result] = await db.execute(
            `INSERT INTO users
            (full_name, email, phone, password_hash, role)
            VALUES (?, ?, ?, ?, 'customer')`,
            [cleanName, cleanEmail, cleanPhone, passwordHash]
        );

        return res.status(201).json({
            success: true,
            message: 'Account created successfully.',
            user: {
                id: result.insertId,
                full_name: cleanName,
                email: cleanEmail,
                phone: cleanPhone,
                role: 'customer'
            }
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        console.error('Registration error:', error);

        return res.status(500).json({
            success: false,
            message: 'An unexpected error occurred.'
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate submitted information
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Find customer by email
        const [users] = await db.execute(
            `SELECT id, full_name, email, phone,
                    password_hash, role, is_active
             FROM users
             WHERE email = ?
             LIMIT 1`,
            [cleanEmail]
        );

        // Reject unknown email
        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const user = users[0];

        // Check whether account is active
        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: 'This account is currently inactive.'
            });
        }

        // Compare submitted password with stored hash
        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // Successful login
        // Successful login: create authentication token
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
}

const token = jwt.sign(
    {
        userId: String(user.id),
        role: user.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn: '1h'
    }
);

// Store token in a protected cookie
res.cookie('bg_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 60 * 60 * 1000,
    path: '/'
});

// Return customer information
return res.status(200).json({
    success: true,
    message: 'Login successful.',
    user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role
    }
});

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            success: false,
            message: 'An unexpected error occurred.'
        });
    }
};

const getProfile = async (req, res) => {
    try {
        const [users] = await db.execute(
            `SELECT id, full_name, email, phone, role, created_at
             FROM users
             WHERE id = ? AND is_active = 1
             LIMIT 1`,
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Customer account not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer profile retrieved successfully.',
            user: users[0]
        });

    } catch (error) {
        console.error('Profile retrieval error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve customer profile.'
        });
    }
};

// Logout function to clear the authentication cookie
const logout = (req, res) => {
    res.clearCookie('bg_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/'
    });

    return res.status(200).json({
        success: true,
        message: 'Logout successful.'
    });
};

module.exports = { register, login, getProfile, logout };
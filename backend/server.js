
const express = require('express');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');

require('dotenv').config({
    path: path.join(__dirname, '.env')
});

const app = express();

// Middleware
app.use(cors({
    origin: [
        'http://localhost:5500',
        'http://127.0.0.1:5500',
        'http://localhost:5502',
        'http://127.0.0.1:5502',
        'https://brushcleann.netlify.app'
    ],
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Authentication routes
app.use('/api/auth', authRoutes);

// Test route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Brush Guru backend is running! Let continue Homie!'
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Brush Guru backend running on port ${PORT}`);
});

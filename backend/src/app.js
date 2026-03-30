const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ 
        success: true, 
        message: 'NIBS Platform API is running',
        timestamp: new Date().toISOString()
    });
});

// Test route
app.get('/api/test', (req, res) => {
    res.json({ success: true, message: 'API is working!' });
});

// Import and use routes one by one
try {
    const authRoutes = require('./routes/auth.routes');
    app.use('/api/auth', authRoutes);
    console.log('✅ Auth routes loaded');
} catch (error) {
    console.log('⚠️  Auth routes not available:', error.message);
}

try {
    const postRoutes = require('./routes/post.routes');
    app.use('/api/posts', postRoutes);
    console.log('✅ Post routes loaded');
} catch (error) {
    console.log('⚠️  Post routes not available:', error.message);
}

try {
    const clubRoutes = require('./routes/club.routes');
    app.use('/api/clubs', clubRoutes);
    console.log('✅ Club routes loaded');
} catch (error) {
    console.log('⚠️  Club routes not available:', error.message);
}

try {
    const eventRoutes = require('./routes/event.routes');
    app.use('/api/events', eventRoutes);
    console.log('✅ Event routes loaded');
} catch (error) {
    console.log('⚠️  Event routes not available:', error.message);
}

try {
    const materialRoutes = require('./routes/material.routes');
    app.use('/api/materials', materialRoutes);
    console.log('✅ Material routes loaded');
} catch (error) {
    console.log('⚠️  Material routes not available:', error.message);
}

try {
    const userRoutes = require('./routes/user.routes');
    app.use('/api/users', userRoutes);
    console.log('✅ User routes loaded');
} catch (error) {
    console.log('⚠️  User routes not available:', error.message);
}

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Server Error'
    });
});

module.exports = app;
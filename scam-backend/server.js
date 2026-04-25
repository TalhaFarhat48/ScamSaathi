require('dotenv').config();
const express = require('express');
const cors = require('cors');

const connectMongo = require('./database/mongo');
const analyzeRoutes = require('./routes/analyzeRoutes');

const app = express();

// Middleware
app.use(cors()); // Enable CORS for Extension compatibility
app.use(express.json()); // Parse JSON request bodies

// Routes
app.use('/', analyzeRoutes);

// Simple health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Scam Detection Backend is running' });
});

// Database Connections & Server Startup
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Attempt to connect to DBs, but don't strictly crash if they are missing locally 
        // for ease of testing during dev. In production, we'd want to ensure they connect.
        try { await connectMongo(); } catch(e) { console.warn('Mongo connection skipped/failed.'); }
        
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Test endpoint: http://localhost:${PORT}/health`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

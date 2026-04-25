const scamDetectionService = require('../services/scamDetectionService');
const Scan = require('../models/Scan');

const analyzeMessage = async (req, res) => {
    try {
        const { message, link, language } = req.body;

        // Input validation
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Run detection logic
        const result = await scamDetectionService.analyzeText(message, link, language);

        // Save full log to MongoDB (we handle it carefully in case mongo isn't up)
        try {
            const newScan = new Scan({
                message,
                link: link || '',
                language: result.detectedLanguage,
                fraudScore: result.fraudScore,
                isScam: result.isScam,
                reasons: result.reasons
            });
            await newScan.save();
        } catch (dbErr) {
            console.error('Failed to save to MongoDB:', dbErr.message);
        }

        // Return response
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in analyzeMessage:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    analyzeMessage
};

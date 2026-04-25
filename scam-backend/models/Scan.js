const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
    message: { type: String, required: true },
    link: { type: String, default: '' },
    language: { type: String, default: 'unknown' },
    fraudScore: { type: Number, required: true },
    isScam: { type: Boolean, required: true },
    reasons: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Scan', scanSchema);

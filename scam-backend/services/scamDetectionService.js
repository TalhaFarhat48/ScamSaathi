const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const analyzeText = async (message, link, language) => {
    try {
        const text = (message || '');
        if (!text) {
            return {
                fraudScore: 0,
                isScam: false,
                reasons: ['No message provided.'],
                detectedLanguage: language || 'unknown'
            };
        }

        // Initialize model
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Build the prompt
        const prompt = `You are a highly efficient and professional Scam Detection AI. 
Analyze the following text (it could be in English, Urdu, or Roman Urdu). 
Assess the likelihood of it being a scam or fraud.

Consider urgency, requests for OTPs/passwords, suspicious links (like ${link || 'none'}), and lottery/prize claims.

Return your response strictly as a JSON object with the following structure:
{
  "fraudScore": <number between 0 and 100>,
  "isScam": <boolean, true if fraudScore >= 50 else false>,
  "reasons": [
    "<string: reason 1 with a minimal relevant emoji (e.g., 🔴 for danger, 🟡 for warning, 🟢 for safe)>",
    "<string: reason 2 with a minimal relevant emoji>"
  ],
  "detectedLanguage": "<string: 'English', 'Urdu', or 'Roman Urdu'>"
}

Text to analyze: "${text}"
Link provided: "${link || 'None'}"
`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        
        // Extract JSON from markdown code block if present
        let jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonStr);

        return {
            fraudScore: parsed.fraudScore || 0,
            isScam: parsed.isScam || false,
            reasons: parsed.reasons || [],
            detectedLanguage: parsed.detectedLanguage || language || 'unknown'
        };

    } catch (error) {
        console.error("Gemini API Error:", error);
        
        // Fallback to basic logic if API fails
        let fraudScore = 0;
        const reasons = ["⚠️ Note: AI analysis failed. Using basic fallback detection."];
        const textLower = (message || '').toLowerCase();
        
        const keywords = ['winner', 'lottery', 'otp', 'password', 'pin', 'jeeto', 'mubarak ho', 'inam', 'act now', 'urgent'];
        const matched = keywords.filter(kw => textLower.includes(kw));
        
        if (matched.length > 0) {
            fraudScore += 50 + (matched.length - 1) * 15;
            reasons.push(`🔴 Found suspicious keywords: ${matched.join(', ')}`);
        }
        
        if (link && link.toLowerCase().includes('.xyz')) {
            fraudScore += 20;
            reasons.push(`🟡 Suspicious link domain detected.`);
        }
        
        fraudScore = Math.min(fraudScore, 100);
        return {
            fraudScore,
            isScam: fraudScore >= 50,
            reasons,
            detectedLanguage: language || 'unknown'
        };
    }
};

module.exports = {
    analyzeText
};

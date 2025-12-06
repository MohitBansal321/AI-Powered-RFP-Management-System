require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) {
        console.error('AI_API_KEY is missing in .env');
        return;
    }

    console.log('Testing with API Key:', apiKey.substring(0, 5) + '...');

    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        // This is a workaround to list models if the SDK supports it, or we infer from error
        // The SDK might not expose listModels directly on the main class in this version
        // But let's try to just use a known older model if these fail.

        // Actually, let's try 'gemini-1.0-pro' which is another alias
        console.log('Attempting to connect to model: gemini-2.0-flash');
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const result = await model.generateContent('Hello');
        const response = await result.response;
        console.log('Success with gemini-2.0-flash! Response:', response.text());
    } catch (error) {
        console.error('Error with gemini-2.0-flash:', error.message);
    }
}

listModels();

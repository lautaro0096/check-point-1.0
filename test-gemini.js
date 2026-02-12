import { GoogleGenerativeAI } from "@google/generative-ai";
import { readFileSync } from "fs";
import { join } from "path";

// Load environment variables manually
try {
    let envFile = readFileSync('.env', 'utf8');
    // Basic check for UTF-16LE if decoded as garbage UTF-8
    if (envFile.includes('\u0000')) {
        envFile = readFileSync('.env', 'utf16le');
    }
    envFile.split(/\r?\n/).forEach(line => {
        const firstEqual = line.indexOf('=');
        if (firstEqual > 0) {
            const key = line.substring(0, firstEqual).trim();
            const value = line.substring(firstEqual + 1).trim();
            process.env[key] = value;
        }
    });
} catch (e) {
    console.log("No .env found:", e.message);
}

const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("❌ No API Key found in process.env");
    process.exit(1);
}
console.log("Using API Key starting with:", apiKey.substring(0, 8));

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

async function run() {
    try {
        console.log("Testing Gemini 1.5 Flash...");
        const result = await model.generateContent("Respond with 'OK' if you can hear me.");
        const response = await result.response;
        console.log("Response:", response.text());
        console.log("✅ Connection successful!");
    } catch (error) {
        console.error("❌ Error during generation:", error);
    }
}

run();

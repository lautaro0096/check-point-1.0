
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

const apiKey = process.env.VITE_GEMINI_API_KEY;

async function testModel() {
    console.log("🔍 Verificando acceso a gemini-2.0-flash-exp...");
    if (!apiKey) {
        console.error("❌ No se encontró API Key");
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
        const result = await model.generateContent("Hola, ¿estás disponible?");
        console.log("✅ Acceso confirmado!");
        console.log("Respuesta:", result.response.text());
    } catch (error) {
        console.error("❌ Error de acceso al modelo:", error.message);
    }
}

testModel();

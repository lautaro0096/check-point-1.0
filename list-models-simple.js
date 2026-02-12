
const apiKey = "AIzaSyDRR8HoeWab-X4NIiavD06cugfW5njuKB4";
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

async function listModels() {
    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log("📋 Modelos disponibles:");
        data.models.forEach(m => {
            console.log(`- ${m.name}`);
        });
    } catch (e) {
        console.error("Error:", e);
    }
}

listModels();

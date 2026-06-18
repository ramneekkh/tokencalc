import { GoogleGenAI } from '@google/genai';

async function main() {
  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project: 'turing-striker-452905-u3',
      location: 'global'
    });

    console.log("Calling countTokens for gemini-3.1-flash-lite via Vertex AI in global location...");
    const response = await ai.models.countTokens({
      model: 'gemini-3.5-flash',
      contents: 'Hello world'
    });
    console.log("Success! Response:", response);
  } catch (error) {
    console.error("Error occurred:", error);
  }
}

main();

import express from 'express';
import cors from 'cors';
import { VertexAI } from '@google-cloud/vertexai';
import { AnthropicVertex } from '@anthropic-ai/vertex-sdk';
import dotenv from 'dotenv';

import { GoogleAuth } from 'google-auth-library';
import fetch from 'node-fetch'; // fetch is globally available in modern node, but node-fetch isn't needed if we are in node 18+. Let's just use global fetch.

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

const auth = new GoogleAuth({
  scopes: 'https://www.googleapis.com/auth/cloud-platform'
});

// You can configure your GCP Project ID and Location via env vars or frontend
app.post('/api/count-tokens', async (req, res) => {
  const { projectId, location, prompt, model } = req.body;

  if (!projectId || !location || !prompt || !model) {
    return res.status(400).json({ error: 'Missing required parameters (projectId, location, prompt, model)' });
  }

  try {
    let tokenCount = 0;
    let requestLocation = location;

    // Overrides location to global for these specific models
    const specModels = ['gemini-3.5-flash', 'gemini-3.1-flash-lite', 'claude-opus-4-8', 'claude-sonnet-4-6'];
    if (specModels.includes(model)) {
      requestLocation = 'global';
    }

    // Get authentication token from Google Application Default Credentials (ADC)
    const client = await auth.getClient();
    const tokenResponse = await client.getAccessToken();
    const accessToken = tokenResponse.token;

    if (!accessToken) {
      throw new Error("Could not retrieve Access Token. Make sure you are authenticated with gcloud auth application-default login.");
    }

    // Check if it is a Gemini model
    if (model.toLowerCase().includes('gemini')) {
      const url = `https://aiplatform.googleapis.com/v1/projects/${projectId}/locations/${requestLocation}/publishers/google/models/${model}:countTokens`;
      console.log(`Calling Gemini REST API: ${url}`);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        })
      });

      const responseText = await response.text();
      console.log(`Gemini REST Status: ${response.status}`);
      console.log(`Gemini REST Response: ${responseText}`);

      if (!response.ok) {
        throw new Error(`Gemini API Error: Status ${response.status} - ${responseText}`);
      }

      const data = JSON.parse(responseText);
      if (data && data.totalTokens !== undefined) {
        tokenCount = data.totalTokens;
      } else {
        throw new Error("Invalid response format from Gemini countTokens API");
      }
    } 
    // Check if it is an Anthropic model
    else if (model.toLowerCase().includes('claude')) {
      const url = `https://aiplatform.googleapis.com/v1/projects/${projectId}/locations/${requestLocation}/publishers/anthropic/models/${model}:rawPredict`;
      console.log(`Calling Anthropic REST API: ${url}`);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          anthropic_version: "vertex-2023-10-16",
          max_tokens: 1,
          messages: [
            {
              role: "user",
              content: [{ type: "text", text: prompt }]
            }
          ]
        })
      });

      const responseText = await response.text();
      console.log(`Anthropic REST Status: ${response.status}`);
      console.log(`Anthropic REST Response: ${responseText}`);

      if (!response.ok) {
        throw new Error(`Anthropic API Error: Status ${response.status} - ${responseText}`);
      }

      const data = JSON.parse(responseText);
      if (data && data.usage && data.usage.input_tokens !== undefined) {
        tokenCount = data.usage.input_tokens;
      } else {
        throw new Error("Invalid response format from Anthropic rawPredict API");
      }
    } else {
      return res.status(400).json({ error: 'Unsupported model prefix.' });
    }

    res.json({ tokens: tokenCount });
  } catch (error) {
    console.error('Error counting tokens:', error);
    res.status(500).json({ error: error.message || 'Failed to count tokens' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

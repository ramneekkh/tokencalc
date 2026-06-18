import { AnthropicVertex } from '@anthropic-ai/vertex-sdk';

async function main() {
  try {
    const client = new AnthropicVertex({
      projectId: 'turing-striker-452905-u3',
      region: 'europe-west1',
    });

    console.log("Calling Anthropic messages.create with max_tokens: 1...");
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet@20240620',
      max_tokens: 1,
      messages: [{ role: 'user', content: 'Hello world' }]
    });
    console.log("Success!");
    console.log("Input tokens (Real):", response.usage.input_tokens);
  } catch (error) {
    console.error("Error occurred:", error);
  }
}

main();

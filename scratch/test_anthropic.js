import { AnthropicVertex } from '@anthropic-ai/vertex-sdk';

async function main() {
  try {
    const client = new AnthropicVertex({
      projectId: 'turing-striker-452905-u3',
      region: 'us-east5', // Anthropic is supported in us-east5
    });

    console.log("Calling Anthropic countTokens for claude-sonnet-4-6 in us-east5...");
    // Note: The model name on Vertex AI is typically prefixed or fully formulated.
    // Let's see if the SDK accepts 'claude-3-5-sonnet@20240620' or the user's specific name 'claude-sonnet-4-6'.
    const response = await client.beta.messages.countTokens({
      model: 'claude-3-opus@20240229',
      messages: [{ role: 'user', content: 'Hello world' }]
    });
    console.log("Success! Input tokens:", response.input_tokens);
  } catch (error) {
    console.error("Error occurred:", error);
  }
}

main();

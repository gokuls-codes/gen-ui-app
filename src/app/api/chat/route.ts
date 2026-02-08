import {
  streamText,
  UIMessage,
  convertToModelMessages,
  tool,
  stepCountIs,
} from "ai";
import z from "zod";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools: {
      weather: tool({
        description: "Get the weather in a location (celsius)",
        inputSchema: z.object({
          location: z.string().describe("The location to get the weather for"),
        }),
        execute: async ({ location }) => {
          const temperature = Math.round(Math.random() * 30);
          return {
            location,
            temperature,
          };
        },
      }),
      convertToFarenheit: tool({
        description: "Convert a temperature from celsius to farenheit",
        inputSchema: z.object({
          celsius: z.number().describe("The temperature in celsius"),
        }),
        execute: async ({ celsius }) => {
          const farenheit = Math.round((celsius * 9) / 5 + 32);
          return {
            celsius,
            farenheit,
          };
        },
      }),
    },
    onStepFinish: ({ toolResults }) => {
      console.log(toolResults);
    },
  });

  return result.toUIMessageStreamResponse();
}

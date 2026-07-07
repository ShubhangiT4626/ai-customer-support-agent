import {
  FunctionCallingConfigMode,
  Type,
  type Content,
  type FunctionDeclaration,
} from "@google/genai";

import { ai } from "@/lib/gemini";
import {
  getCustomerTool,
  refundEligibilityTool,
  refundPolicyTool,
} from "@/lib/tools";
import { AgentLogger } from "@/lib/logger";
import type { ChatResponse } from "@/types";

const MODEL_NAME = process.env.MODEL_NAME ?? "gemini-2.5-flash";

const functionDeclarations: FunctionDeclaration[] = [
  {
    name: "get_customer_by_order_id",
    description:
      "Look up the customer and order record in the CRM using an e-commerce order ID.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        orderId: {
          type: Type.STRING,
          description: "Order ID such as ORD1001.",
        },
      },
      required: ["orderId"],
    },
  },
  {
    name: "get_refund_policy",
    description:
      "Load the company's strict refund policy document. Use this before making a refund decision.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "check_refund_eligibility",
    description:
      "Validate an order against all deterministic refund policy rules and return whether the refund is approved or denied.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        orderId: {
          type: Type.STRING,
          description: "Order ID to validate.",
        },
      },
      required: ["orderId"],
    },
  },
];

function getOrderId(args: Record<string, unknown> | undefined): string {
  const orderId = args?.orderId;

  if (typeof orderId !== "string") {
    throw new Error("Tool call is missing a valid orderId.");
  }

  return orderId;
}

export async function runRefundAgent(
  message: string
): Promise<ChatResponse> {
  const logger = new AgentLogger();

  logger.add("Received customer request.", "info");

  const contents: Content[] = [
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  const config = {
    systemInstruction: `
You are an AI customer support agent for an e-commerce company.

Your job is to handle refund requests using the available tools.

Rules:

1. Never invent customer or order information.
2. For a refund request, identify the order ID from the conversation.
3. If no order ID is provided, ask the customer for the order ID.
4. Use get_customer_by_order_id to retrieve the CRM record.
5. If the order does not exist, explain that the order could not be found.
6. Use get_refund_policy before making a refund decision.
7. Use check_refund_eligibility to apply the deterministic business rules.
8. Never approve or deny a refund without calling the required tools.
9. Treat tool results as the source of truth.
10. Give the customer a concise, polite explanation of the final decision.
11. Do not expose hidden chain-of-thought. Only provide the final customer-facing answer.
`,
    tools: [
      {
        functionDeclarations,
      },
    ],
    toolConfig: {
      functionCallingConfig: {
        mode: FunctionCallingConfigMode.AUTO,
      },
    },
  };

  const MAX_ITERATIONS = 8;

  try {
    for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
      logger.add(
        `Agent iteration ${iteration + 1}: requesting next action from Gemini.`,
        "info"
      );

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config,
      });

      const candidateContent = response.candidates?.[0]?.content;

      if (!candidateContent?.parts?.length) {
        throw new Error("Gemini returned no usable response.");
      }

      contents.push(candidateContent);

      const functionCalls = candidateContent.parts
        .map((part) => part.functionCall)
        .filter(
          (
            call
          ): call is NonNullable<
            (typeof candidateContent.parts)[number]["functionCall"]
          > => Boolean(call?.name)
        );

      if (functionCalls.length === 0) {
        const reply = candidateContent.parts
          .map((part) => part.text ?? "")
          .join("")
          .trim();

        if (!reply) {
          throw new Error("Gemini returned neither a tool call nor text.");
        }

        logger.add("Agent produced the final customer response.", "success");

        return {
          reply,
          logs: logger.getLogs(),
        };
      }

      const functionResponseParts = [];

      for (const functionCall of functionCalls) {
        const toolName = functionCall.name;
        const args = functionCall.args as
          | Record<string, unknown>
          | undefined;

        try {
          let result: unknown;

          switch (toolName) {
            case "get_customer_by_order_id": {
  const orderId = getOrderId(args);

  logger.add(`Searching CRM for ${orderId}.`, "info");

  const customerResult = await getCustomerTool(orderId);

  result = customerResult;

  if (customerResult.found) {
    logger.add(`CRM record found for ${orderId}.`, "success");
  } else {
    logger.add(`No CRM record found for ${orderId}.`, "warning");
  }

  break;
}

            case "get_refund_policy": {
              logger.add("Loading refund policy document.", "info");

              result = await refundPolicyTool();

              logger.add("Refund policy loaded successfully.", "success");

              break;
            }

            case "check_refund_eligibility": {
  const orderId = getOrderId(args);

  logger.add(
    `Validating ${orderId} against refund rules.`,
    "info"
  );

  const refundDecision = await refundEligibilityTool(orderId);

  result = refundDecision;

  if (refundDecision.approved) {
    logger.add(
      `Refund eligibility approved for ${orderId}: ${refundDecision.reason}`,
      "success"
    );
  } else {
    logger.add(
      `Refund eligibility denied for ${orderId}: ${refundDecision.reason}`,
      "warning"
    );
  }

  break;
}

            default:
              result = {
                error: `Unknown tool: ${toolName}`,
              };

              logger.add(`Unknown tool requested: ${toolName}.`, "error");
          }

          functionResponseParts.push({
            functionResponse: {
              name: toolName,
              response: {
                result,
              },
            },
          });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Tool execution failed.";

          logger.add(
            `${toolName} failed: ${errorMessage}`,
            "error"
          );

          functionResponseParts.push({
            functionResponse: {
              name: toolName,
              response: {
                error: errorMessage,
              },
            },
          });
        }
      }

      contents.push({
        role: "user",
        parts: functionResponseParts,
      });
    }

    logger.add(
      "Agent stopped because the maximum iteration limit was reached.",
      "error"
    );

    return {
      reply:
        "I couldn't complete the refund request safely. Please try again or contact customer support.",
      logs: logger.getLogs(),
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unexpected agent failure.";

    logger.add(`Agent failure: ${errorMessage}`, "error");

    return {
      reply:
        "I couldn't process your request right now. Please try again shortly.",
      logs: logger.getLogs(),
    };
  }
}
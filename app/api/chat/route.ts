import { NextRequest, NextResponse } from "next/server";

import { runRefundAgent } from "@/lib/agent";
import type { ChatRequest } from "@/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ChatRequest>;
    const message = body.message?.trim();

    if (!message) {
      return NextResponse.json(
        {
          error: "Message is required.",
        },
        {
          status: 400,
        }
      );
    }

    const result = await runRefundAgent(message);

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/chat failed:", error);

    return NextResponse.json(
      {
        error: "Unable to process the request.",
      },
      {
        status: 500,
      }
    );
  }
}
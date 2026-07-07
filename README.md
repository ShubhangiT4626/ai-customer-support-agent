# AI Customer Support Agent

A full-stack AI-powered customer support application built with Next.js and Google Gemini.

The application processes e-commerce refund requests using an LLM-driven tool-calling agent. The agent dynamically retrieves customer and order information from a mock CRM, reads the refund policy, validates deterministic refund rules, and returns an approval or denial response.

The application also includes an Agent Activity dashboard that displays observable agent actions, tool calls, validation results, and failures.

## Features

- Customer support chat interface
- AI-powered refund request handling
- Google Gemini integration
- Raw function-calling agent loop
- Dynamic tool selection by the LLM
- Mock CRM containing 15 customer profiles
- Strict refund policy document
- Deterministic refund eligibility validation
- Refund approval and denial scenarios
- Agent activity and tool execution logs
- Agent iteration limit for safety
- Error handling for tool and AI provider failures
- Responsive Next.js frontend
- Production build support

## Tech Stack

- Next.js 15
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Google Gemini API
- `@google/genai`
- Raw Function Calling

## Architecture

The application follows a simple full-stack architecture:

```text
Customer
   |
   v
Next.js Chat Interface
   |
   v
POST /api/chat
   |
   v
Gemini Agent Loop
   |
   +-------------------------------+
   |                               |
   v                               |
Gemini selects a tool              |
   |                               |
   v                               |
Tool Execution                     |
   |                               |
   +--> CRM Lookup                 |
   +--> Refund Policy Retrieval    |
   +--> Refund Eligibility Check   |
   |                               |
   v                               |
Tool Result returned to Gemini ----+
   |
   v
Final Customer-Facing Response
   |
   v
Chat Response + Agent Activity Logs
```

## Agent Workflow

The application uses a raw function-calling agent loop.

When a customer submits a refund request:

1. The customer message is sent to the `/api/chat` route.

2. The API route passes the request to the Gemini agent.

3. Gemini analyzes the request and dynamically decides which available tool to call.

4. The application executes the selected tool.

5. The tool result is returned to Gemini.

6. Gemini may request additional tools depending on the information required.

7. The loop continues until Gemini produces a final customer-facing response or the maximum iteration limit is reached.

The LLM chooses which tools to invoke, while deterministic application code executes the tools and validates the refund rules.

## Available Agent Tools

### `get_customer_by_order_id`

Retrieves customer and order information from the mock CRM using an order ID.

### `get_refund_policy`

Loads the strict refund policy document used by the support system.

### `check_refund_eligibility`

Evaluates the order against deterministic refund rules and returns an approval or denial decision with a reason.

## Project Structure

```text
ai-customer-support-agent/
|
+-- app/
|   +-- api/
|   |   +-- chat/
|   |       +-- route.ts
|   +-- page.tsx
|
+-- components/
|   +-- admin/
|   +-- chat/
|   +-- shared/
|   +-- ui/
|
+-- data/
|   +-- customers.json
|   +-- refund_policy.md
|
+-- lib/
|   +-- agent.ts
|   +-- crm.ts
|   +-- gemini.ts
|   +-- logger.ts
|   +-- refund.ts
|   +-- tools.ts
|
+-- types/
|   +-- index.ts
|
+-- .env.example
+-- README.md
```

## Mock CRM

The application includes a mock CRM dataset containing 15 customer profiles and their e-commerce order information.

The agent does not access the CRM data directly. It retrieves customer and order information through the CRM lookup tool.

## Refund Policy

The project contains a strict refund policy document:

```text
data/refund_policy.md
```

The agent can retrieve this policy through the `get_refund_policy` tool.

Final refund eligibility is validated by deterministic application logic instead of allowing the LLM to independently approve or deny refunds.

This design keeps business-rule enforcement predictable and reduces the risk of hallucinated refund decisions.

## Agent Activity Logs

The application displays observable agent execution activity, including:

- Agent iterations
- CRM lookup attempts
- Successful or failed customer lookups
- Refund policy retrieval
- Refund eligibility validation
- Approval or denial results
- Tool execution failures
- Agent failures

The dashboard displays execution logs returned with the completed API response.

The current implementation does not stream logs to the browser in real time.

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js 20 or later
- npm
- Git

You also need a Google Gemini API key.

## Installation

### 1. Clone the repository

```bash
git clone <your-public-github-repository-url>
```

Move into the project directory:

```bash
cd ai-customer-support-agent
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

On macOS or Linux:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Add your Google Gemini API key to `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
MODEL_NAME=gemini-2.5-flash
```

Never commit `.env.local` or your real API key to GitHub.

### 4. Start the development server

```bash
npm run dev
```

Open the application in your browser at:

```text
http://localhost:3000
```

## Production Build

Create an optimized production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## Demo Scenarios

The mock CRM includes orders that can demonstrate successful refund approvals and policy-based denials.

### Standard Refund Request

```text
I want a refund for order ORD1001.
```

Expected behavior:

- The agent looks up the order in the CRM.
- The agent retrieves the refund policy.
- The agent invokes the refund eligibility tool.
- The deterministic refund rules approve the request.
- The agent returns a customer-friendly approval response.
- The Agent Activity panel displays the executed actions and validation result.

### Policy Violation / Denied Refund

```text
Please refund order ORD1005.
```

Expected behavior:

- The agent looks up the order in the CRM.
- The agent retrieves the refund policy.
- The agent invokes the refund eligibility tool.
- The deterministic refund rules identify the policy violation.
- The refund request is denied.
- The agent returns a customer-friendly explanation.
- The Agent Activity panel displays the executed actions and denial result.

## Safety and Reliability

The project uses several safeguards:

- The LLM cannot directly execute application functions.
- Only declared tools can be requested by the model.
- Tool arguments are validated before execution.
- CRM data is retrieved through application-controlled functions.
- Refund decisions are enforced by deterministic business logic.
- Tool results are treated as the source of truth.
- Tool failures are returned to the agent for handling.
- Agent iterations are limited to prevent infinite loops.
- API keys are stored in environment variables and excluded from version control.

## API Endpoint

### `POST /api/chat`

Request:

```json
{
  "message": "I want a refund for order ORD1001"
}
```

Response:

```json
{
  "reply": "Customer-facing response generated by the agent.",
  "logs": [
    {
      "id": "log-id",
      "timestamp": "timestamp",
      "message": "CRM record found for ORD1001.",
      "status": "success"
    }
  ]
}
```

## Known Limitations

- The application uses mock CRM data instead of a production database.
- Agent activity logs are returned after request completion rather than streamed to the browser.
- The application does not currently include voice interaction.
- Gemini API usage is subject to provider quotas and rate limits.
- The application demonstrates refund decision processing but does not connect to a real payment gateway or issue real refunds.
- Chat history is maintained in the browser UI, while each backend agent request currently processes the submitted message independently.

## Future Improvements

Possible improvements include:

- Streaming agent activity logs using Server-Sent Events or WebSockets
- Voice interaction using OpenAI Realtime API, ElevenLabs, or LiveKit
- Persistent conversation sessions
- Production CRM and database integration
- Authentication and role-based admin access
- Human approval workflow for high-value refunds
- Retry and backoff handling for temporary AI provider failures
- Automated unit and integration tests
- Cloud deployment

## Demo Video

Loom / Google Drive Demo:

```text
Add your demo video link here before submission.
```

## Author

Developed as a hands-on product vertical slice for a Next.js Developer hiring assignment.
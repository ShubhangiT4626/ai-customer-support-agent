"use client";

import type { FormEvent } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatWindowProps {
  messages: Message[];
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function ChatWindow({
  messages,
  input,
  loading,
  onInputChange,
  onSubmit,
}: ChatWindowProps) {
  return (
    <section className="flex h-[70vh] flex-col rounded-xl border bg-white shadow-sm">
      <div className="border-b p-5">
        <h2 className="text-lg font-semibold">Customer Chat</h2>
        <p className="text-sm text-gray-500">
          Ask about an e-commerce refund.
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 && (
          <div className="rounded-lg bg-slate-50 p-4 text-sm text-gray-500">
            Try: I want a refund for order ORD1001
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                message.role === "user"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-900"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-gray-500">
              Processing refund request...
            </div>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex gap-3 border-t p-4">
        <input
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="Type your refund request..."
          disabled={loading}
          className="flex-1 rounded-lg border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}
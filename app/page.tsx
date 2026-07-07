"use client";

import { useState, type FormEvent } from "react";

import Header from "@/components/shared/Header";
import ChatWindow from "@/components/chat/ChatWindow";
import ReasoningPanel from "@/components/admin/ReasoningPanel";
import type { AgentLog, ChatResponse } from "@/types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = input.trim();

    if (!message || loading) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        role: "user",
        content: message,
      },
    ]);

    setInput("");
    setLogs([]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat request failed.");
      }

      const data = (await response.json()) as ChatResponse;

      setLogs(data.logs);

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't process your request. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

 return (
  <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
    <Header />

    <div className="mx-auto max-w-7xl px-6 py-6">
      <div className="mb-5">
        <h2 className="text-2xl font-semibold text-slate-900">
          Refund Support Console
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Chat with the customer support agent and inspect its tool execution activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <ChatWindow
          messages={messages}
          input={input}
          loading={loading}
          onInputChange={setInput}
          onSubmit={handleSubmit}
        />

        <ReasoningPanel logs={logs} loading={loading} />
      </div>
    </div>
  </main>
); 
}
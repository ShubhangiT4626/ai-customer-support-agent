import { Bot, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Bot size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              AI Customer Support Agent
            </h1>

            <p className="text-sm text-slate-500">
              LLM-powered refund processing system
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 text-sm text-slate-500 sm:flex">
          <ShieldCheck size={17} />
          Policy-grounded decisions
        </div>
      </div>
    </header>
  );
}
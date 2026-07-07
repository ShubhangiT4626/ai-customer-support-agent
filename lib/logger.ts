import { AgentLog } from "@/types";

export class AgentLogger {
  private logs: AgentLog[] = [];

  add(
    message: string,
    status: AgentLog["status"] = "info"
  ): void {
    this.logs.push({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      message,
      status,
    });
  }

  getLogs(): AgentLog[] {
    return [...this.logs];
  }
}
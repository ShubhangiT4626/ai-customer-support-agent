export interface Customer {
  customerId: string;
  name: string;
  email: string;
  orderId: string;
  product: string;
  category: "Physical" | "Digital" | "Gift Card";
  price: number;
  purchaseDate: string;
  deliveryStatus: "Delivered" | "Pending";
  refundStatus: "None" | "Refunded";
  refundCount: number;
  damageReported: boolean;
}

export interface AgentLog {
  id: string;
  timestamp: string;
  message: string;
  status: "info" | "success" | "warning" | "error";
}

export interface RefundDecision {
  approved: boolean;
  reason: string;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  reply: string;
  logs: AgentLog[];
}
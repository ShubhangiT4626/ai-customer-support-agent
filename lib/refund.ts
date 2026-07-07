import { Customer, RefundDecision } from "@/types";

export function checkRefundEligibility(customer: Customer): RefundDecision {
  // Already refunded
  if (customer.refundStatus === "Refunded") {
    return {
      approved: false,
      reason: "This order has already been refunded.",
    };
  }

  // Order not delivered
  if (customer.deliveryStatus !== "Delivered") {
    return {
      approved: false,
      reason: "The order has not been delivered yet.",
    };
  }

  // Digital products
  if (customer.category === "Digital") {
    return {
      approved: false,
      reason: "Digital products are non-refundable.",
    };
  }

  // Gift cards
  if (customer.category === "Gift Card") {
    return {
      approved: false,
      reason: "Gift cards are non-refundable.",
    };
  }

  // Customer damage
  if (customer.damageReported) {
    return {
      approved: false,
      reason: "Customer-reported damage is not eligible for a refund.",
    };
  }

  // Refund limit
  if (customer.refundCount >= 2) {
    return {
      approved: false,
      reason: "Refund limit exceeded.",
    };
  }

  // 30-day policy
  const purchaseDate = new Date(customer.purchaseDate);
  const today = new Date();
  const days =
    (today.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24);

  if (days > 30) {
    return {
      approved: false,
      reason: "Refund requests are only allowed within 30 days of purchase.",
    };
  }

  return {
    approved: true,
    reason: "The customer meets all refund policy requirements.",
  };
}
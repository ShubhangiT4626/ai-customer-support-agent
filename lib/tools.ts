import fs from "fs";
import path from "path";

import { getCustomerByOrderId } from "./crm";
import { checkRefundEligibility } from "./refund";

export async function getCustomerTool(orderId: string) {
  const customer = getCustomerByOrderId(orderId);

  if (!customer) {
    return {
      found: false,
      message: `Customer with order ID ${orderId} not found.`,
    };
  }

  return {
    found: true,
    customer,
  };
}

export async function refundEligibilityTool(orderId: string) {
  const customer = getCustomerByOrderId(orderId);

  if (!customer) {
    return {
      approved: false,
      reason: "Customer not found.",
    };
  }

  return checkRefundEligibility(customer);
}

export async function refundPolicyTool() {
  const filePath = path.join(
    process.cwd(),
    "data",
    "refund_policy.md"
  );

  const policy = fs.readFileSync(filePath, "utf8");

  return {
    policy,
  };
}
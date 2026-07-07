import customers from "@/data/customers.json";
import { Customer } from "@/types";

const customerData = customers as Customer[];

export function getCustomerByOrderId(orderId: string): Customer | null {
  return (
    customerData.find(
      (customer) => customer.orderId.toLowerCase() === orderId.toLowerCase()
    ) ?? null
  );
}

export function getCustomerByEmail(email: string): Customer | null {
  return (
    customerData.find(
      (customer) => customer.email.toLowerCase() === email.toLowerCase()
    ) ?? null
  );
}

export function getAllCustomers(): Customer[] {
  return customerData;
}
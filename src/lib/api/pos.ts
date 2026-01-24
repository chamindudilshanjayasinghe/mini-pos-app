import { z } from "zod";
import { apiRequest, successEnvelope } from "./http";
import {
  CategorySchema,
  CreateOrderRequestSchema,
  ItemSchema,
  OrderSchema,
  PayOrderRequestSchema,
  PaymentSchema,
} from "./schemas";

const CategoryListResponseSchema = successEnvelope(z.array(CategorySchema));
const ItemListResponseSchema = successEnvelope(z.array(ItemSchema));
const OrderResponseSchema = successEnvelope(OrderSchema);
const PaymentResponseSchema = successEnvelope(PaymentSchema);

export async function listPosCategories(signal?: AbortSignal) {
  const res = await apiRequest({
    path: "/api/pos/categories",
    schema: CategoryListResponseSchema,
    signal,
  });
  return res.data;
}

export async function listItemsByCategory(categoryId: number, signal?: AbortSignal) {
  const res = await apiRequest({
    path: `/api/pos/categories/${categoryId}/items`,
    schema: ItemListResponseSchema,
    signal,
  });
  return res.data;
}

export async function createOrder(input: unknown, signal?: AbortSignal) {
  const parsed = CreateOrderRequestSchema.parse(input);
  const res = await apiRequest({
    path: "/api/pos/orders",
    method: "POST",
    body: parsed,
    schema: OrderResponseSchema,
    signal,
  });
  return res.data;
}

export async function payOrder(orderId: number, input: unknown, signal?: AbortSignal) {
  const parsed = PayOrderRequestSchema.parse(input);
  const res = await apiRequest({
    path: `/api/pos/orders/${orderId}/payment`,
    method: "POST",
    body: parsed,
    schema: PaymentResponseSchema,
    signal,
  });
  return res.data;
}


import { z } from "zod";
import { apiRequest, successEnvelope } from "./http";
import {
  CategorySchema,
  CreateCategoryRequestSchema,
  CreateItemRequestSchema,
  ItemSchema,
  OrderSchema,
} from "./schemas";

const CategoryListResponseSchema = successEnvelope(z.array(CategorySchema));
const CategoryResponseSchema = successEnvelope(CategorySchema);
const ItemResponseSchema = successEnvelope(ItemSchema);
const TransactionResponseSchema = successEnvelope(OrderSchema);

const TransactionListMetaSchema = z.object({
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  take: z.number().int().positive(),
  hasMore: z.boolean(),
});
const TransactionListResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(OrderSchema),
  meta: TransactionListMetaSchema,
});

export async function listAdminCategories(signal?: AbortSignal) {
  const res = await apiRequest({
    path: "/api/admin/categories",
    schema: CategoryListResponseSchema,
    signal,
  });
  return res.data;
}

export async function createCategory(input: unknown, signal?: AbortSignal) {
  const parsed = CreateCategoryRequestSchema.parse(input);
  const res = await apiRequest({
    path: "/api/admin/categories",
    method: "POST",
    body: parsed,
    schema: CategoryResponseSchema,
    signal,
  });
  return res.data;
}

export async function createItem(input: unknown, signal?: AbortSignal) {
  const parsed = CreateItemRequestSchema.parse(input);
  const res = await apiRequest({
    path: "/api/admin/items",
    method: "POST",
    body: parsed,
    schema: ItemResponseSchema,
    signal,
  });
  return res.data;
}

export type TransactionFilters = {
  from?: string;
  to?: string;
  status?: "OPEN" | "PAID" | "CANCELLED";
  paymentMethod?: "CASH" | "CARD";
  skip?: number;
  take?: number;
};

export async function listTransactions(filters: TransactionFilters, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.status) params.set("status", filters.status);
  if (filters.paymentMethod) params.set("paymentMethod", filters.paymentMethod);
  if (typeof filters.skip === "number") params.set("skip", String(filters.skip));
  if (typeof filters.take === "number") params.set("take", String(filters.take));

  const res = await apiRequest({
    path: `/api/admin/transactions${params.toString() ? `?${params.toString()}` : ""}`,
    schema: TransactionListResponseSchema,
    signal,
  });
  return { data: res.data, meta: res.meta };
}

export async function getTransaction(orderId: number, signal?: AbortSignal) {
  const res = await apiRequest({
    path: `/api/admin/transactions/${orderId}`,
    schema: TransactionResponseSchema,
    signal,
  });
  return res.data;
}

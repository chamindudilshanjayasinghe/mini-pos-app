"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createOrder, listItemsByCategory, listPosCategories, payOrder } from "../pos";
import { queryKeys } from "../queryKeys";
import type { Category } from "../schemas";

export function usePosCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.pos.categories(),
    queryFn: ({ signal }) => listPosCategories(signal),
  });
}

export function usePosItemsForCategoryQuery(categoryId: number | "all", categories: Category[] | undefined) {
  const enabled = categoryId === "all" ? (categories?.length ?? 0) > 0 : true;

  const single = useQuery({
    queryKey: categoryId === "all" ? ["pos", "items", "all-disabled"] : queryKeys.pos.itemsByCategory(categoryId),
    queryFn: ({ signal }) => listItemsByCategory(categoryId as number, signal),
    enabled: categoryId !== "all",
  });

  const many = useQueries({
    queries:
      categoryId === "all" && categories
        ? categories.map((c) => ({
            queryKey: queryKeys.pos.itemsByCategory(c.id),
            queryFn: ({ signal }: { signal: AbortSignal }) => listItemsByCategory(c.id, signal),
            enabled,
          }))
        : [],
  });

  if (categoryId !== "all") return { data: single.data, isLoading: single.isLoading, error: single.error };

  const isLoading = many.some((q) => q.isLoading);
  const error = many.find((q) => q.error)?.error;
  const data = many.flatMap((q) => q.data ?? []);
  return { data, isLoading, error };
}

export function usePosCheckoutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      taxRate?: number;
      items: { itemId: number; quantity: number }[];
      payment: { method: "CASH"; receivedAmount: number } | { method: "CARD" };
    }) => {
      const order = await createOrder({ taxRate: args.taxRate, items: args.items });
      const payment = await payOrder(order.id, args.payment);
      return { order, payment };
    },
    onSuccess: ({ payment }) => {
      toast.success(
        payment.method === "CASH"
          ? `Payment successful. Change: $${Number(payment.change).toFixed(2)}`
          : "Payment successful.",
      );
      // Keep cache warm; no POS list endpoints to refetch besides categories/items.
      qc.invalidateQueries({ queryKey: queryKeys.pos.categories() }).catch(() => {});
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Checkout failed";
      toast.error(message);
    },
  });
}


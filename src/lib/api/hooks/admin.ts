"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createCategory, createItem, getTransaction, listAdminCategories, listTransactions, type TransactionFilters } from "../admin";
import { queryKeys } from "../queryKeys";

export function useAdminCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.admin.categories(),
    queryFn: ({ signal }) => listAdminCategories(signal),
  });
}

export function useCreateCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string }) => createCategory(input),
    onSuccess: () => {
      toast.success("Category created.");
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }).catch(() => {});
      qc.invalidateQueries({ queryKey: queryKeys.pos.categories() }).catch(() => {});
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to create category");
    },
  });
}

export function useCreateItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; price: number; categoryId: number; imageUrl?: string | null; isActive?: boolean }) =>
      createItem(input),
    onSuccess: () => {
      toast.success("Item created.");
      // Items are keyed under POS by category id
      qc.invalidateQueries({ queryKey: ["pos"] }).catch(() => {});
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to create item");
    },
  });
}

export function useAdminTransactionsQuery(filters: TransactionFilters) {
  return useQuery({
    queryKey: queryKeys.admin.transactions(filters),
    queryFn: ({ signal }) => listTransactions(filters, signal),
    placeholderData: (prev) => prev,
  });
}

export function useAdminTransactionQuery(orderId: number | null) {
  return useQuery({
    queryKey: orderId ? queryKeys.admin.transaction(orderId) : ["admin", "transaction", "none"],
    queryFn: ({ signal }) => getTransaction(orderId as number, signal),
    enabled: orderId !== null,
  });
}

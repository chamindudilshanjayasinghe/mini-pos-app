"use client";

import React, { useMemo, useState } from "react";
import { PackagePlus, Tag, ArrowLeft, RefreshCcw, ReceiptText, Search } from "lucide-react";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { ThemeToggle } from "@/src/components/ui/ThemeToggle";
import { useAdminCategoriesQuery, useAdminTransactionQuery, useAdminTransactionsQuery, useCreateCategoryMutation, useCreateItemMutation } from "@/src/lib/api/hooks/admin";
import { listItemsByCategory } from "@/src/lib/api/pos";
import { queryKeys } from "@/src/lib/api/queryKeys";
import type { Category as ApiCategory } from "@/src/lib/api/schemas";
import { TransactionDetailsModal } from "./components/TransactionDetailsModal";

const NewCategorySchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
});

const NewItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  price: z
    .number({ message: "Price must be a number" })
    .finite()
    .nonnegative("Price must be >= 0"),
  categoryId: z.number().int().positive("Select a category"),
  imageUrl: z.string().url("Image URL must be a valid URL").nullable().optional(),
  isActive: z.boolean().optional(),
});

const EMPTY_CATEGORIES: ApiCategory[] = [];

const TransactionFiltersSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  status: z.enum(["OPEN", "PAID", "CANCELLED"]).optional(),
  paymentMethod: z.enum(["CASH", "CARD"]).optional(),
  skip: z.number().int().min(0).optional(),
  take: z.number().int().min(1).max(100).optional(),
});

function toIsoOrUndefined(datetimeLocal: string): string | undefined {
  const v = datetimeLocal.trim();
  if (!v) return undefined;
  const d = new Date(v);
  if (!Number.isFinite(d.getTime())) return undefined;
  return d.toISOString();
}

function fmtMoney(value: string) {
  const n = Number(value);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : `$${value}`;
}

function fmtDate(value: string) {
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toLocaleString() : value;
}

export default function AdminScreen() {
  const [activeTab, setActiveTab] = useState<"catalog" | "transactions">("catalog");
  const categoriesQuery = useAdminCategoriesQuery();
  const createCategory = useCreateCategoryMutation();
  const createItem = useCreateItemMutation();

  const [categoryName, setCategoryName] = useState("");

  const categories = categoriesQuery.data ?? EMPTY_CATEGORIES;
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const itemsQuery = useQuery({
    queryKey: selectedCategoryId ? queryKeys.pos.itemsByCategory(selectedCategoryId) : ["pos", "itemsByCategory", "none"],
    queryFn: ({ signal }) => listItemsByCategory(selectedCategoryId as number, signal),
    enabled: selectedCategoryId !== null,
  });

  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemCategoryId, setItemCategoryId] = useState<number | "">("");
  const [itemImageUrl, setItemImageUrl] = useState("");

  const categoryOptions = useMemo(() => categories.slice().sort((a, b) => a.name.localeCompare(b.name)), [categories]);

  // Transactions
  const [txFrom, setTxFrom] = useState("");
  const [txTo, setTxTo] = useState("");
  const [txStatus, setTxStatus] = useState<"" | "OPEN" | "PAID" | "CANCELLED">("");
  const [txPaymentMethod, setTxPaymentMethod] = useState<"" | "CASH" | "CARD">("");
  const [txTake, setTxTake] = useState(25);
  const [txPage, setTxPage] = useState(0);
  const [txOrderId, setTxOrderId] = useState("");

  const txFilters = useMemo(() => {
    const parsed = TransactionFiltersSchema.safeParse({
      from: toIsoOrUndefined(txFrom),
      to: toIsoOrUndefined(txTo),
      status: txStatus || undefined,
      paymentMethod: txPaymentMethod || undefined,
      skip: txPage * Math.min(100, txTake),
      take: Math.min(100, txTake),
    });
    // If invalid, fall back to safe defaults (and UI will show errors via toast on apply)
    return parsed.success ? parsed.data : { skip: 0, take: 25 };
  }, [txFrom, txTo, txStatus, txPaymentMethod, txPage, txTake]);

  const transactionsQuery = useAdminTransactionsQuery(txFilters);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const transactionQuery = useAdminTransactionQuery(selectedOrderId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1">
              <Button
                variant="ghost"
                tone="neutral"
                className="h-10 rounded-full px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700/40"
                onClick={() => (window.location.href = "/")}
              >
                <ArrowLeft size={16} />
                POS
              </Button>
              <Button
                variant="ghost"
                tone="neutral"
                className="h-10 rounded-full px-4 text-sm font-semibold bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 pointer-events-none"
                aria-current="page"
              >
                Admin
              </Button>
            </div>
            <h1 className="font-bold text-xl truncate hidden sm:block">Admin Panel</h1>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Button
              variant="outline"
              className="rounded-full px-4 py-2 text-sm font-semibold"
              onClick={() => {
                if (activeTab === "catalog") categoriesQuery.refetch();
                else transactionsQuery.refetch();
              }}
              disabled={activeTab === "catalog" ? categoriesQuery.isFetching : transactionsQuery.isFetching}
            >
              <RefreshCcw size={16} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1">
            <Button
              variant="ghost"
              tone="neutral"
              className={`h-10 rounded-full px-4 text-sm font-semibold ${
                activeTab === "catalog"
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 pointer-events-none"
                  : "text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700/40"
              }`}
              onClick={() => setActiveTab("catalog")}
            >
              Catalog
            </Button>
            <Button
              variant="ghost"
              tone="neutral"
              className={`h-10 rounded-full px-4 text-sm font-semibold ${
                activeTab === "transactions"
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 pointer-events-none"
                  : "text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700/40"
              }`}
              onClick={() => setActiveTab("transactions")}
            >
              <ReceiptText size={16} />
              Transactions
            </Button>
          </div>
        </div>

        {activeTab === "catalog" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Tag size={18} className="text-blue-600" />
            <h2 className="font-bold text-lg">Categories</h2>
          </div>

          <form
            className="flex flex-col sm:flex-row gap-2 mb-4"
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = NewCategorySchema.safeParse({ name: categoryName });
              if (!parsed.success) {
                toast.error(parsed.error.issues[0]?.message ?? "Invalid category name");
                return;
              }
              createCategory.mutate(parsed.data, {
                onSuccess: () => setCategoryName(""),
              });
            }}
          >
            <Input
              placeholder="New category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              disabled={createCategory.isPending}
              className="flex-1"
            />
            <Button
              type="submit"
              variant="solid"
              tone="primary"
              className="rounded-xl px-5 py-2.5 font-semibold sm:w-auto w-full justify-center"
              disabled={createCategory.isPending}
            >
              Add
            </Button>
          </form>

          {categoriesQuery.isLoading ? (
            <p className="text-slate-500">Loading categories...</p>
          ) : categoriesQuery.error ? (
            <p className="text-slate-500">
              {(categoriesQuery.error as Error).message}
            </p>
          ) : (
            <div className="space-y-2">
              {categoryOptions.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`w-full text-left p-3 rounded-xl border transition-colors ${
                    selectedCategoryId === c.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50"
                  }`}
                  onClick={() => setSelectedCategoryId(c.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-xs text-slate-500">#{c.id}</span>
                  </div>
                </button>
              ))}
              {categoryOptions.length === 0 && <p className="text-slate-500">No categories yet.</p>}
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <PackagePlus size={18} className="text-blue-600" />
            <h2 className="font-bold text-lg">Create Item</h2>
          </div>

          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = NewItemSchema.safeParse({
                name: itemName,
                price: Number(itemPrice),
                categoryId: itemCategoryId === "" ? 0 : itemCategoryId,
                imageUrl: itemImageUrl.trim().length ? itemImageUrl.trim() : null,
                isActive: true,
              });
              if (!parsed.success) {
                toast.error(parsed.error.issues[0]?.message ?? "Invalid item details");
                return;
              }

              createItem.mutate(parsed.data, {
                onSuccess: () => {
                  setItemName("");
                  setItemPrice("");
                  setItemCategoryId("");
                  setItemImageUrl("");
                },
              });
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Name</label>
                <Input value={itemName} onChange={(e) => setItemName(e.target.value)} disabled={createItem.isPending} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Price</label>
                <Input
                  inputMode="decimal"
                  placeholder="e.g. 4.00"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  disabled={createItem.isPending}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Category</label>
                <select
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={itemCategoryId}
                  onChange={(e) => setItemCategoryId(e.target.value ? Number(e.target.value) : "")}
                  disabled={createItem.isPending}
                >
                  <option value="">Select...</option>
                  {categoryOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Image URL (optional)</label>
                <Input
                  placeholder="https://..."
                  value={itemImageUrl}
                  onChange={(e) => setItemImageUrl(e.target.value)}
                  disabled={createItem.isPending}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="solid"
              tone="primary"
              className="w-full rounded-xl py-3"
              disabled={createItem.isPending}
            >
              {createItem.isPending ? "Creating..." : "Create item"}
            </Button>
          </form>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-bold text-lg">Items</h2>
            <div className="text-sm text-slate-500">
              {selectedCategoryId ? `Category #${selectedCategoryId}` : "Select a category to view items"}
            </div>
          </div>

          {selectedCategoryId === null ? (
            <p className="text-slate-500">Pick a category from the left.</p>
          ) : itemsQuery.isLoading ? (
            <p className="text-slate-500">Loading items...</p>
          ) : itemsQuery.error ? (
            <p className="text-slate-500">{(itemsQuery.error as Error).message}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 border-b border-slate-200">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Price</th>
                    <th className="py-2 pr-4">Active</th>
                    <th className="py-2 pr-4">ID</th>
                  </tr>
                </thead>
                <tbody>
                  {(itemsQuery.data ?? []).map((i) => (
                    <tr key={i.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4 font-medium">{i.name}</td>
                      <td className="py-2 pr-4 font-mono">${Number(i.price).toFixed(2)}</td>
                      <td className="py-2 pr-4">{i.isActive ? "Yes" : "No"}</td>
                      <td className="py-2 pr-4 text-slate-500">#{i.id}</td>
                    </tr>
                  ))}
                  {(itemsQuery.data ?? []).length === 0 && (
                    <tr>
                      <td className="py-6 text-slate-500" colSpan={4}>
                        No items in this category.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
          </div>
        ) : (
          <div className="space-y-4">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-bold text-lg">Transaction Report</h2>
                  <p className="text-sm text-slate-500">Filter orders by date range, status, and payment method.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">From</label>
                  <Input
                    type="datetime-local"
                    value={txFrom}
                    onChange={(e) => {
                      setTxFrom(e.target.value);
                      setTxPage(0);
                    }}
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">To</label>
                  <Input
                    type="datetime-local"
                    value={txTo}
                    onChange={(e) => {
                      setTxTo(e.target.value);
                      setTxPage(0);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Status</label>
                  <select
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={txStatus}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === "" || v === "OPEN" || v === "PAID" || v === "CANCELLED") {
                        setTxStatus(v);
                        setTxPage(0);
                      }
                    }}
                  >
                    <option value="">Any</option>
                    <option value="OPEN">OPEN</option>
                    <option value="PAID">PAID</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Payment</label>
                  <select
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={txPaymentMethod}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === "" || v === "CASH" || v === "CARD") {
                        setTxPaymentMethod(v);
                        setTxPage(0);
                      }
                    }}
                  >
                    <option value="">Any</option>
                    <option value="CARD">CARD</option>
                    <option value="CASH">CASH</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Page size</label>
                  <select
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={String(txTake)}
                    onChange={(e) => {
                      setTxTake(Math.min(100, Number(e.target.value)));
                      setTxPage(0);
                    }}
                  >
                    {[10, 25, 50, 100].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-4 flex items-end gap-2">
                  <Button
                    variant="outline"
                    className="rounded-xl px-4 py-2 font-semibold"
                    onClick={() => {
                      setTxFrom("");
                      setTxTo("");
                      setTxStatus("");
                      setTxPaymentMethod("");
                      setTxTake(25);
                      setTxPage(0);
                    }}
                  >
                    Clear
                  </Button>
                  <Button
                    variant="solid"
                    tone="primary"
                    className="rounded-xl px-4 py-2 font-semibold"
                    onClick={() => {
                      const parsed = TransactionFiltersSchema.safeParse({
                        from: toIsoOrUndefined(txFrom),
                        to: toIsoOrUndefined(txTo),
                        status: txStatus || undefined,
                        paymentMethod: txPaymentMethod || undefined,
                        skip: 0,
                        take: Math.min(100, txTake),
                      });
                      if (!parsed.success) {
                        toast.error(parsed.error.issues[0]?.message ?? "Invalid filters");
                        return;
                      }
                      setTxPage(0);
                      transactionsQuery.refetch();
                    }}
                    disabled={transactionsQuery.isFetching}
                  >
                    {transactionsQuery.isFetching ? "Loading..." : "Apply"}
                  </Button>
                </div>

                <div className="md:col-span-2 flex items-end gap-2">
                  <div className="flex-1 space-y-1">
                    <label className="text-sm font-medium text-slate-700">Order ID</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <Input
                        placeholder="e.g. 1024"
                        className="pl-9"
                        inputMode="numeric"
                        value={txOrderId}
                        onChange={(e) => setTxOrderId(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    className="rounded-xl px-4 py-2 font-semibold"
                    onClick={() => {
                      const n = Number(txOrderId);
                      if (!Number.isFinite(n) || n <= 0) {
                        toast.error("Enter a valid order id");
                        return;
                      }
                      setSelectedOrderId(n);
                    }}
                  >
                    View
                  </Button>
                </div>
              </div>
            </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h3 className="font-bold text-lg">Results</h3>
                  <p className="text-sm text-slate-500">
                    {transactionsQuery.data?.meta
                      ? `Total ${transactionsQuery.data.meta.total} • page ${txPage + 1} / ${Math.max(
                          1,
                          Math.ceil(transactionsQuery.data.meta.total / Math.max(1, transactionsQuery.data.meta.take)),
                        )}`
                      : "—"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    className="rounded-xl px-4 py-2 font-semibold"
                    disabled={txPage === 0}
                    onClick={() => setTxPage(Math.max(0, txPage - 1))}
                  >
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-xl px-4 py-2 font-semibold"
                    disabled={!transactionsQuery.data?.meta?.hasMore}
                    onClick={() => setTxPage(txPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>

              {transactionsQuery.isLoading ? (
                <p className="text-slate-500">Loading transactions...</p>
              ) : transactionsQuery.error ? (
                <p className="text-slate-500">{(transactionsQuery.error as Error).message}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500 border-b border-slate-200">
                        <th className="py-2 pr-4">Order</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2 pr-4">Payment</th>
                        <th className="py-2 pr-4">Total</th>
                        <th className="py-2 pr-4">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(transactionsQuery.data?.data ?? []).map((o) => (
                        <tr
                          key={o.id}
                          className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                          onClick={() => setSelectedOrderId(o.id)}
                        >
                          <td className="py-2 pr-4 font-medium">#{o.id}</td>
                          <td className="py-2 pr-4">{o.status}</td>
                          <td className="py-2 pr-4">{o.payment?.method ?? "—"}</td>
                          <td className="py-2 pr-4 font-mono">{fmtMoney(o.total)}</td>
                          <td className="py-2 pr-4 text-slate-500">{fmtDate(o.createdAt)}</td>
                        </tr>
                      ))}
                      {(transactionsQuery.data?.data ?? []).length === 0 && (
                        <tr>
                          <td className="py-6 text-slate-500" colSpan={5}>
                            No transactions found for these filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <TransactionDetailsModal
              isOpen={selectedOrderId !== null}
              onClose={() => setSelectedOrderId(null)}
              order={transactionQuery.data ?? null}
              isLoading={transactionQuery.isLoading}
              error={transactionQuery.error}
            />
          </div>
        )}
      </main>
    </div>
  );
}


"use client";

import React from "react";
import { X } from "lucide-react";
import type { Order } from "@/src/lib/api/schemas";
import { Button } from "@/src/components/ui/Button";
import { IconButton } from "@/src/components/ui/IconButton";

function fmtMoney(value: string) {
  const n = Number(value);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : `$${value}`;
}

function fmtDate(value: string) {
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toLocaleString() : value;
}

export function TransactionDetailsModal({
  isOpen,
  onClose,
  order,
  isLoading,
  error,
}: {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  isLoading: boolean;
  error: unknown;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200 dark:border-slate-800">
        <div className="bg-slate-900 dark:bg-slate-950 text-white p-5 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-sm text-slate-300">Transaction</p>
            <h2 className="text-xl font-bold truncate">#{order?.id ?? "—"}</h2>
          </div>
          <IconButton
            onClick={onClose}
            variant="ghost"
            size="md"
            className="text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X size={22} />
          </IconButton>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto">
          {isLoading ? (
            <div className="text-slate-600 dark:text-slate-300">Loading...</div>
          ) : error ? (
            <div className="text-slate-600 dark:text-slate-300">
              {error instanceof Error ? error.message : "Failed to load transaction"}
            </div>
          ) : !order ? (
            <div className="text-slate-600 dark:text-slate-300">No data.</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Status</p>
                  <p className="font-semibold mt-1">{order.status}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Created</p>
                  <p className="font-semibold mt-1">{fmtDate(order.createdAt)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                  <p className="font-semibold mt-1">{fmtMoney(order.total)}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                  <p className="font-semibold">Payment</p>
                </div>
                <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Method</p>
                    <p className="font-medium mt-1">{order.payment?.method ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Amount</p>
                    <p className="font-medium mt-1">{order.payment ? fmtMoney(order.payment.amount) : "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Received</p>
                    <p className="font-medium mt-1">
                      {order.payment?.receivedAmount ? fmtMoney(order.payment.receivedAmount) : "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Change</p>
                    <p className="font-medium mt-1">
                      {order.payment?.changeAmount ? fmtMoney(order.payment.changeAmount) : "—"}
                    </p>
                  </div>
                  <div className="md:col-span-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Paid at</p>
                    <p className="font-medium mt-1">{order.payment?.paidAt ? fmtDate(order.payment.paidAt) : "—"}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <p className="font-semibold">Items</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{order.items.length} lines</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <th className="py-2 px-4">Item</th>
                        <th className="py-2 px-4">Qty</th>
                        <th className="py-2 px-4">Unit</th>
                        <th className="py-2 px-4">Line</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((l) => (
                        <tr key={l.id} className="border-b border-slate-100 dark:border-slate-800">
                          <td className="py-2 px-4 font-medium">{l.item.name}</td>
                          <td className="py-2 px-4">{l.quantity}</td>
                          <td className="py-2 px-4 font-mono">{fmtMoney(l.unitPrice)}</td>
                          <td className="py-2 px-4 font-mono">{fmtMoney(l.lineTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Subtotal</p>
                  <p className="font-semibold mt-1">{fmtMoney(order.subtotal)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tax</p>
                  <p className="font-semibold mt-1">{fmtMoney(order.tax)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                  <p className="font-semibold mt-1">{fmtMoney(order.total)}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
          <Button variant="outline" className="rounded-xl px-4 py-2" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}


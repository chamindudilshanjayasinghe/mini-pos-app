"use client";

import React from "react";
import { Receipt, X } from "lucide-react";
import type { CartLine, CartTotals } from "../domain/schemas";
import { formatMoney } from "@/src/lib/money";
import { TAX_RATE } from "../domain/schemas";
import { Button } from "@/src/components/ui/Button";
import { IconButton } from "@/src/components/ui/IconButton";
import { Input } from "@/src/components/ui/Input";

type CheckoutModalProps = {
  isOpen: boolean;
  onClose: () => void;
  cart: readonly CartLine[];
  totals: CartTotals;
  paymentMethod: "CASH" | "CARD";
  onPaymentMethod: (method: "CASH" | "CARD") => void;
  cashReceived: string;
  onCashReceived: (value: string) => void;
  isSubmitting?: boolean;
  onConfirm: () => void;
};

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  totals,
  paymentMethod,
  onPaymentMethod,
  cashReceived,
  onCashReceived,
  isSubmitting,
  onConfirm,
}: CheckoutModalProps) {
  if (!isOpen) return null;

  const cashReceivedNumber = Number(cashReceived);
  const cashReceivedValid = Number.isFinite(cashReceivedNumber) && cashReceivedNumber >= totals.total;
  const change = cashReceivedValid ? cashReceivedNumber - totals.total : 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200 dark:border-slate-800">
        <div className="bg-slate-900 dark:bg-slate-950 text-white p-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Receipt size={24} className="text-blue-400" />
            <h2 className="text-xl font-bold">Receipt Preview</h2>
          </div>
          <IconButton
            onClick={onClose}
            variant="ghost"
            size="md"
            className="text-slate-400 hover:text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X size={24} />
          </IconButton>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          <div className="text-center mb-6">
            <p className="font-bold text-2xl text-slate-800 dark:text-slate-100">MINI POS</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">123 Commerce St, Tech City</p>
            <p className="text-xs text-slate-400 dark:text-slate-400 mt-1">{new Date().toLocaleString()}</p>
          </div>

          <div className="border-t border-b border-dashed border-slate-300 dark:border-slate-700 py-4 mb-4 space-y-2">
            {cart.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-slate-700 dark:text-slate-200">
                  {item.quantity}x {item.name}
                </span>
                <span className="font-medium text-slate-900 dark:text-slate-100">{formatMoney(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal</span>
              <span>{formatMoney(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Tax ({Math.round(TAX_RATE * 100)}%)</span>
              <span>{formatMoney(totals.tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900 dark:text-slate-100 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span>Total</span>
              <span>{formatMoney(totals.total)}</span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Payment method</p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                onClick={() => onPaymentMethod("CARD")}
                variant={paymentMethod === "CARD" ? "solid" : "outline"}
                tone={paymentMethod === "CARD" ? "primary" : "neutral"}
                className="py-3 rounded-xl font-semibold"
                disabled={isSubmitting}
              >
                Card
              </Button>
              <Button
                type="button"
                onClick={() => onPaymentMethod("CASH")}
                variant={paymentMethod === "CASH" ? "solid" : "outline"}
                tone={paymentMethod === "CASH" ? "primary" : "neutral"}
                className="py-3 rounded-xl font-semibold"
                disabled={isSubmitting}
              >
                Cash
              </Button>
            </div>

            {paymentMethod === "CASH" && (
              <div className="mt-4 space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Cash received</label>
                <Input
                  inputMode="decimal"
                  placeholder="e.g. 50"
                  value={cashReceived}
                  onChange={(e) => onCashReceived(e.target.value)}
                  disabled={isSubmitting}
                />
                <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
                  <span>Change</span>
                  <span className="font-medium">{formatMoney(Math.max(0, change))}</span>
                </div>
                {!cashReceivedValid && cashReceived.trim().length > 0 && (
                  <p className="text-sm text-red-600">Received amount must be at least {formatMoney(totals.total)}.</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 py-3 px-4 rounded-xl font-semibold"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            variant="solid"
            tone="primary"
            className="flex-1 py-3 px-4 rounded-xl font-semibold shadow-lg shadow-blue-200"
            disabled={isSubmitting || cart.length === 0 || (paymentMethod === "CASH" && !cashReceivedValid)}
          >
            {isSubmitting ? "Processing..." : "Print & Pay"}
          </Button>
        </div>
      </div>
    </div>
  );
}


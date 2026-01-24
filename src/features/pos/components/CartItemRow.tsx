"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import type { CartLine } from "../domain/schemas";
import { formatMoney } from "@/src/lib/money";
import { IconButton } from "@/src/components/ui/IconButton";

type CartItemRowProps = {
  item: CartLine;
  onQty: (productId: number, delta: number) => void;
};

export function CartItemRow({ item, onQty }: CartItemRowProps) {
  return (
    <div className="flex items-center justify-between p-3 mb-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="flex items-center gap-3 overflow-hidden">
        <div className={`w-12 h-12 rounded-md ${item.color} shrink-0 flex items-center justify-center`}>
          <span className="font-bold text-xs text-slate-600 dark:text-slate-100">x{item.quantity}</span>
        </div>
        <div className="min-w-0">
          <h4 className="font-medium text-slate-800 dark:text-slate-100 truncate text-sm">{item.name}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">{formatMoney(item.price * item.quantity)}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 ml-2">
        <IconButton
          onClick={() => onQty(item.productId, -1)}
          variant="ghost"
          size="sm"
          className="bg-slate-100 text-slate-600 hover:bg-slate-200 active:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:active:bg-slate-600"
          aria-label={`Decrease ${item.name}`}
        >
          <Minus size={14} />
        </IconButton>
        <IconButton
          onClick={() => onQty(item.productId, 1)}
          variant="ghost"
          size="sm"
          className="bg-blue-50 text-blue-600 hover:bg-blue-100 active:bg-blue-200 dark:bg-blue-950/40 dark:text-blue-200 dark:hover:bg-blue-900/40 dark:active:bg-blue-900/60"
          aria-label={`Increase ${item.name}`}
        >
          <Plus size={14} />
        </IconButton>
      </div>
    </div>
  );
}


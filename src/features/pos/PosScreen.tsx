"use client";

import React, { useMemo, useState } from "react";
import {
  Banknote,
  Coffee,
  CreditCard,
  IceCream,
  LayoutGrid,
  Loader2,
  Monitor,
  Search,
  ShoppingCart,
  Trash2,
  Utensils,
  X,
  Zap,
} from "lucide-react";
import { calcTotals, filterProducts } from "./domain/cart";
import { CheckoutModal } from "./components/CheckoutModal";
import { CartItemRow } from "./components/CartItemRow";
import { ProductCard } from "./components/ProductCard";
import { PosProvider, usePosActions, usePosState } from "./state/posStore";
import { formatMoney } from "@/src/lib/money";
import { Input } from "@/src/components/ui/Input";
import { Button } from "@/src/components/ui/Button";
import { IconButton } from "@/src/components/ui/IconButton";
import { ThemeToggle } from "@/src/components/ui/ThemeToggle";
import { usePosCategoriesQuery, usePosCheckoutMutation, usePosItemsForCategoryQuery } from "@/src/lib/api/hooks/pos";
import type { Category as ApiCategory, Item } from "@/src/lib/api/schemas";
import { TAX_RATE } from "./domain/schemas";

const CATEGORY_ICONS = {
  zap: Zap,
  coffee: Coffee,
  utensils: Utensils,
  iceCream: IceCream,
} as const;

const PRODUCT_COLORS = [
  "bg-amber-100 dark:bg-slate-800",
  "bg-emerald-100 dark:bg-slate-800",
  "bg-sky-100 dark:bg-slate-800",
  "bg-violet-100 dark:bg-slate-800",
  "bg-rose-100 dark:bg-slate-800",
  "bg-orange-100 dark:bg-slate-800",
  "bg-lime-100 dark:bg-slate-800",
  "bg-teal-100 dark:bg-slate-800",
] as const;

const EMPTY_API_CATEGORIES: ApiCategory[] = [];

function iconKeyFromCategoryName(name: string): keyof typeof CATEGORY_ICONS {
  const n = name.toLowerCase();
  if (n.includes("coffee")) return "coffee";
  if (n.includes("dessert") || n.includes("ice") || n.includes("sweet")) return "iceCream";
  if (n.includes("food") || n.includes("meal") || n.includes("lunch") || n.includes("dinner")) return "utensils";
  return "zap";
}

function itemToProduct(item: Item) {
  const price = Number(item.price);
  return {
    id: item.id,
    name: item.name,
    price: Number.isFinite(price) ? price : 0,
    categoryId: item.categoryId,
    imageUrl: item.imageUrl ?? null,
    color: PRODUCT_COLORS[item.id % PRODUCT_COLORS.length],
  };
}

function PosScreenInner() {
  const { activeCategory, searchQuery, cart, isCheckoutOpen, showMobileCart } = usePosState();
  const { setCategory, setSearch, addToCart, updateQuantity, clearCart, openCheckout, closeCheckout, openMobileCart, closeMobileCart } =
    usePosActions();

  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD">("CARD");
  const [cashReceived, setCashReceived] = useState<string>("");
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);

  const categoriesQuery = usePosCategoriesQuery();
  const apiCategories = categoriesQuery.data ?? EMPTY_API_CATEGORIES;
  const itemsQuery = usePosItemsForCategoryQuery(activeCategory, apiCategories);
  const checkoutMutation = usePosCheckoutMutation();

  const categories = useMemo(() => {
    const apiMapped = apiCategories.map((c) => ({
      id: c.id,
      name: c.name,
      iconKey: iconKeyFromCategoryName(c.name),
    }));
    return [{ id: "all" as const, name: "All Items", iconKey: "zap" as const }, ...apiMapped];
  }, [apiCategories]);

  const products = useMemo(() => {
    const items = itemsQuery.data ?? [];
    return items.filter((i) => i.isActive).map(itemToProduct);
  }, [itemsQuery.data]);

  const filteredProducts = useMemo(
    () => filterProducts(products, activeCategory, searchQuery),
    [products, activeCategory, searchQuery],
  );

  const totals = useMemo(() => calcTotals(cart), [cart]);

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear the cart?")) clearCart();
  };

  const handleCheckout = async () => {
    const payment =
      paymentMethod === "CASH"
        ? { method: "CASH" as const, receivedAmount: Number(cashReceived) }
        : { method: "CARD" as const };

    let res: Awaited<ReturnType<typeof checkoutMutation.mutateAsync>> | null = null;
    try {
      res = await checkoutMutation.mutateAsync({
        taxRate: TAX_RATE,
        items: cart.map((l) => ({ itemId: l.productId, quantity: l.quantity })),
        payment,
      });
    } catch {
      return;
    }
    if (!res) return;

    setLastOrderId(res.order.id);
    clearCart();
    closeCheckout();
    closeMobileCart();
    setCashReceived("");
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans overflow-hidden">
      {/* --- Left Side: Menu Section --- */}
      <div className="flex-1 flex flex-col h-full min-w-0">
        {/* Header */}
        <header className="bg-white dark:bg-slate-900 p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Monitor size={20} />
            </div>
            <h1 className="font-bold text-xl hidden sm:block">Mini POS</h1>
          </div>

          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-400" size={18} />
            <Input
              type="text"
              placeholder="Search products..."
              className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-full py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1">
              <Button
                variant="ghost"
                tone="neutral"
                className="h-10 rounded-full px-4 text-sm font-semibold bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 pointer-events-none"
                aria-current="page"
              >
                POS
              </Button>
              <Button
                variant="ghost"
                tone="neutral"
                className="h-10 rounded-full px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700/40"
                onClick={() => (window.location.href = "/admin")}
              >
                <LayoutGrid size={16} />
                Admin
              </Button>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Categories */}
        <div className="px-4 pt-4 pb-2 overflow-x-auto no-scrollbar">
          <div className="flex gap-2">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.iconKey];
              return (
                <Button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  variant="ghost"
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    activeCategory === cat.id
                      ? "bg-slate-900 text-white shadow-lg shadow-slate-200 dark:bg-slate-100 dark:text-slate-900 dark:shadow-black/20"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <Icon size={18} />
                  {cat.name}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <main className="flex-1 overflow-y-auto p-4">
          {categoriesQuery.isLoading || itemsQuery.isLoading ? (
            <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-300 py-20 gap-3">
              <Loader2 size={28} className="animate-spin" aria-hidden="true" />
              <p className="font-medium">Loading items...</p>
            </div>
          ) : categoriesQuery.error || itemsQuery.error ? (
            <div className="flex flex-col items-center justify-center text-slate-500 py-20">
              <p className="font-medium">Failed to load products.</p>
              <p className="text-sm mt-1 opacity-70">
                {(categoriesQuery.error ?? itemsQuery.error) instanceof Error
                  ? (categoriesQuery.error ?? itemsQuery.error)!.message
                  : "Unknown error"}
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20 md:pb-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center text-slate-400 py-20">
                <Search size={48} className="mb-4 opacity-20" />
                <p>No products found.</p>
              </div>
            )}
          </div>
          )}
        </main>
      </div>

      {/* --- Right Side: Cart Section (Desktop) --- */}
      <div
        className={`
        fixed inset-0 md:static md:inset-auto z-40 bg-white dark:bg-slate-900 md:w-96 border-l border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 transform 
        ${showMobileCart ? "translate-x-0" : "translate-x-full md:translate-x-0"}
      `}
      >
        {/* Mobile Header for Cart */}
        <div className="md:hidden p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
          <h2 className="font-bold text-lg">Current Order</h2>
          <IconButton
            onClick={closeMobileCart}
            variant="outline"
            size="md"
            className="bg-white dark:bg-slate-900"
            aria-label="Close cart"
          >
            <X size={20} />
          </IconButton>
        </div>

        {/* Desktop Header */}
        <div className="hidden md:flex p-5 border-b border-slate-100 dark:border-slate-800 items-center justify-between">
          <div>
            <h2 className="font-bold text-xl">Current Order</h2>
            <p className="text-sm text-slate-400 dark:text-slate-400">Transaction #{lastOrderId ?? "—"}</p>
          </div>
          <IconButton
            onClick={handleClearCart}
            variant="ghost"
            tone="danger"
            size="md"
            className="rounded-lg"
            title="Clear Cart"
            aria-label="Clear cart"
          >
            <Trash2 size={20} />
          </IconButton>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50 dark:bg-slate-950/40">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <ShoppingCart size={32} className="opacity-40" />
              </div>
              <p className="font-medium">Cart is empty</p>
              <p className="text-sm text-center max-w-50">Select items from the menu to start an order.</p>
            </div>
          ) : (
            cart.map((item) => <CartItemRow key={item.productId} item={item} onQty={updateQuantity} />)
          )}
        </div>

        {/* Cart Summary & Actions */}
        <div className="p-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-[0_-5px_20px_rgba(0,0,0,0.03)]">
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-slate-600 text-sm">
              <span>Subtotal</span>
              <span className="font-mono font-medium">{formatMoney(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-sm">
              <span>Tax (8%)</span>
              <span className="font-mono font-medium">{formatMoney(totals.tax)}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-dashed border-slate-200">
              <span className="font-bold text-lg text-slate-800">Total</span>
              <span className="font-bold text-2xl text-blue-600">{formatMoney(totals.total)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              disabled={cart.length === 0}
              variant="outline"
              className="col-span-1 flex flex-col items-center justify-center p-3 rounded-xl text-slate-600 transition-colors"
              onClick={() => {
                setPaymentMethod("CARD");
                openCheckout();
              }}
            >
              <CreditCard size={20} className="mb-1" />
              <span className="text-xs font-semibold">Card</span>
            </Button>
            <Button
              disabled={cart.length === 0}
              variant="outline"
              className="col-span-1 flex flex-col items-center justify-center p-3 rounded-xl text-slate-600 transition-colors"
              onClick={() => {
                setPaymentMethod("CASH");
                openCheckout();
              }}
            >
              <Banknote size={20} className="mb-1" />
              <span className="text-xs font-semibold">Cash</span>
            </Button>
            <Button
              onClick={openCheckout}
              disabled={cart.length === 0}
              variant="solid"
              tone="neutral"
              className="col-span-2 py-4 rounded-xl font-bold text-lg shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              Pay {formatMoney(totals.total)}
            </Button>
          </div>
        </div>
      </div>

      {/* --- Mobile Cart Toggle --- */}
      {!showMobileCart && cart.length > 0 && (
        <div className="md:hidden fixed bottom-4 left-4 right-4 z-30">
          <Button
            onClick={openMobileCart}
            variant="solid"
            tone="neutral"
            className="w-full p-4 rounded-xl shadow-xl flex items-center justify-between animate-in slide-in-from-bottom-5 fade-in duration-300"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 px-3 py-1 rounded-full text-sm font-bold">{totals.itemCount}</div>
              <span className="font-semibold">View Order</span>
            </div>
            <span className="font-bold text-lg">{formatMoney(totals.total)}</span>
          </Button>
        </div>
      )}

      {/* Modals */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={closeCheckout}
        cart={cart}
        totals={totals}
        paymentMethod={paymentMethod}
        onPaymentMethod={setPaymentMethod}
        cashReceived={cashReceived}
        onCashReceived={setCashReceived}
        isSubmitting={checkoutMutation.isPending}
        onConfirm={handleCheckout}
      />
    </div>
  );
}

export default function PosScreen() {
  return (
    <PosProvider>
      <PosScreenInner />
    </PosProvider>
  );
}


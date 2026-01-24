"use client";

import React, { createContext, useContext, useMemo, useReducer } from "react";
import { z } from "zod";
import type { CartLine, CategoryId, Product } from "../domain/schemas";
import { CategoryIdSchema } from "../domain/schemas";
import { addProductToCart, updateCartQuantity } from "../domain/cart";

type PosState = {
  activeCategory: CategoryId;
  searchQuery: string;
  cart: CartLine[];
  isCheckoutOpen: boolean;
  showMobileCart: boolean;
};

type PosAction =
  | { type: "category/set"; id: CategoryId }
  | { type: "search/set"; query: string }
  | { type: "cart/add"; product: Product }
  | { type: "cart/qty"; productId: number; delta: number }
  | { type: "cart/clear" }
  | { type: "checkout/open" }
  | { type: "checkout/close" }
  | { type: "mobileCart/open" }
  | { type: "mobileCart/close" };

const PosStateContext = createContext<PosState | null>(null);
const PosDispatchContext = createContext<React.Dispatch<PosAction> | null>(null);

const SearchQuerySchema = z.string().max(80);

function reducer(state: PosState, action: PosAction): PosState {
  switch (action.type) {
    case "category/set":
      return { ...state, activeCategory: action.id };
    case "search/set": {
      const parsed = SearchQuerySchema.safeParse(action.query);
      return { ...state, searchQuery: parsed.success ? parsed.data : state.searchQuery };
    }
    case "cart/add":
      return { ...state, cart: addProductToCart(state.cart, action.product) };
    case "cart/qty":
      return { ...state, cart: updateCartQuantity(state.cart, action.productId, action.delta) };
    case "cart/clear":
      return { ...state, cart: [] };
    case "checkout/open":
      return { ...state, isCheckoutOpen: true };
    case "checkout/close":
      return { ...state, isCheckoutOpen: false };
    case "mobileCart/open":
      return { ...state, showMobileCart: true };
    case "mobileCart/close":
      return { ...state, showMobileCart: false };
    default:
      return state;
  }
}

export function PosProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    activeCategory: "all",
    searchQuery: "",
    cart: [],
    isCheckoutOpen: false,
    showMobileCart: false,
  });

  const stableState = useMemo(() => state, [state]);
  return (
    <PosStateContext.Provider value={stableState}>
      <PosDispatchContext.Provider value={dispatch}>{children}</PosDispatchContext.Provider>
    </PosStateContext.Provider>
  );
}

export function usePosState(): PosState {
  const ctx = useContext(PosStateContext);
  if (!ctx) throw new Error("usePosState must be used within PosProvider");
  return ctx;
}

export function usePosActions() {
  const dispatch = useContext(PosDispatchContext);
  if (!dispatch) throw new Error("usePosActions must be used within PosProvider");

  return {
    setCategory: (id: CategoryId) => dispatch({ type: "category/set", id }),
    setSearch: (query: string) => dispatch({ type: "search/set", query }),
    addToCart: (product: Product) => dispatch({ type: "cart/add", product }),
    updateQuantity: (productId: number, delta: number) =>
      dispatch({ type: "cart/qty", productId, delta }),
    clearCart: () => dispatch({ type: "cart/clear" }),
    openCheckout: () => dispatch({ type: "checkout/open" }),
    closeCheckout: () => dispatch({ type: "checkout/close" }),
    openMobileCart: () => dispatch({ type: "mobileCart/open" }),
    closeMobileCart: () => dispatch({ type: "mobileCart/close" }),
  };
}

export function parseCategoryId(value: string): CategoryId | null {
  if (value === "all") return "all";
  const asNumber = Number(value);
  const parsed = CategoryIdSchema.safeParse(asNumber);
  return parsed.success ? parsed.data : null;
}


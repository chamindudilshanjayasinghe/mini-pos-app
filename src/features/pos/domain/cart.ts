import type { CartLine, CartTotals, CategoryId, Product } from "./schemas";
import { TAX_RATE } from "./schemas";

export function filterProducts(
  products: readonly Product[],
  activeCategory: CategoryId,
  searchQuery: string,
): Product[] {
  const q = searchQuery.trim().toLowerCase();
  return products.filter((p) => {
    const matchesCategory = activeCategory === "all" || p.categoryId === activeCategory;
    const matchesSearch = q.length === 0 || p.name.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });
}

export function addProductToCart(cart: readonly CartLine[], product: Product): CartLine[] {
  const existing = cart.find((l) => l.productId === product.id);
  if (existing) {
    return cart.map((l) =>
      l.productId === product.id ? { ...l, quantity: l.quantity + 1 } : l,
    );
  }
  return [
    ...cart,
    {
      productId: product.id,
      name: product.name,
      price: product.price,
      color: product.color,
      quantity: 1,
    },
  ];
}

export function updateCartQuantity(
  cart: readonly CartLine[],
  productId: number,
  delta: number,
): CartLine[] {
  return cart
    .map((l) => {
      if (l.productId !== productId) return l;
      return { ...l, quantity: Math.max(0, l.quantity + delta) };
    })
    .filter((l) => l.quantity > 0);
}

export function removeFromCart(cart: readonly CartLine[], productId: number): CartLine[] {
  return cart.filter((l) => l.productId !== productId);
}

export function clearCart(): CartLine[] {
  return [];
}

export function calcTotals(cart: readonly CartLine[], taxRate: number = TAX_RATE): CartTotals {
  const subtotal = cart.reduce((acc, l) => acc + l.price * l.quantity, 0);
  const tax = subtotal * taxRate;
  const itemCount = cart.reduce((acc, l) => acc + l.quantity, 0);
  return {
    subtotal,
    tax,
    total: subtotal + tax,
    itemCount,
  };
}

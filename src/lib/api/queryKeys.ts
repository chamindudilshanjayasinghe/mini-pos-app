export const queryKeys = {
  pos: {
    categories: () => ["pos", "categories"] as const,
    itemsByCategory: (categoryId: number) => ["pos", "itemsByCategory", categoryId] as const,
  },
  admin: {
    categories: () => ["admin", "categories"] as const,
    transactions: (filters: {
      from?: string;
      to?: string;
      status?: "OPEN" | "PAID" | "CANCELLED";
      paymentMethod?: "CASH" | "CARD";
      skip?: number;
      take?: number;
    }) => ["admin", "transactions", filters] as const,
    transaction: (orderId: number) => ["admin", "transaction", orderId] as const,
  },
};


import { z } from "zod";

export const CategorySchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});
export type Category = z.infer<typeof CategorySchema>;

export const ItemSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  price: z.string().min(1), // API returns decimal as string
  imageUrl: z.string().nullable().optional(),
  isActive: z.boolean(),
  categoryId: z.number().int().positive(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});
export type Item = z.infer<typeof ItemSchema>;

export const OrderItemSchema = z.object({
  id: z.number().int().positive(),
  quantity: z.number().int().positive(),
  unitPrice: z.string().min(1),
  lineTotal: z.string().min(1),
  orderId: z.number().int().positive(),
  itemId: z.number().int().positive(),
  item: ItemSchema,
});
export type OrderItem = z.infer<typeof OrderItemSchema>;

export const OrderSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["OPEN", "PAID", "CANCELLED"]),
  subtotal: z.string().min(1),
  tax: z.string().min(1),
  total: z.string().min(1),
  taxRate: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  items: z.array(OrderItemSchema),
  payment: z
    .object({
      id: z.number().int().positive(),
      method: z.enum(["CASH", "CARD"]),
      amount: z.string().min(1),
      receivedAmount: z.string().nullable().optional(),
      changeAmount: z.string().nullable().optional(),
      paidAt: z.string().min(1),
      orderId: z.number().int().positive(),
    })
    .nullable()
    .optional(),
});
export type Order = z.infer<typeof OrderSchema>;

export const PaymentSchema = z.object({
  orderId: z.number().int().positive(),
  method: z.enum(["CASH", "CARD"]),
  amount: z.string().min(1),
  receivedAmount: z.string().nullable().optional(),
  change: z.string().min(1),
});
export type Payment = z.infer<typeof PaymentSchema>;

// Requests
export const CreateCategoryRequestSchema = z.object({
  name: z.string().min(1).max(80),
});
export type CreateCategoryRequest = z.infer<typeof CreateCategoryRequestSchema>;

export const CreateItemRequestSchema = z.object({
  name: z.string().min(1).max(120),
  price: z.number().finite().nonnegative(),
  categoryId: z.number().int().positive(),
  imageUrl: z.string().url().nullable().optional(),
  isActive: z.boolean().optional(),
});
export type CreateItemRequest = z.infer<typeof CreateItemRequestSchema>;

export const CreateOrderRequestSchema = z.object({
  taxRate: z.number().min(0).max(1).optional(),
  items: z
    .array(
      z.object({
        itemId: z.number().int().positive(),
        quantity: z.number().int().min(1),
      }),
    )
    .min(1),
});
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;

export const PayOrderRequestSchema = z.discriminatedUnion("method", [
  z.object({
    method: z.literal("CASH"),
    receivedAmount: z.number().finite().nonnegative(),
  }),
  z.object({
    method: z.literal("CARD"),
  }),
]);
export type PayOrderRequest = z.infer<typeof PayOrderRequestSchema>;


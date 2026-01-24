import { z } from "zod";

export const CategoryIdSchema = z.union([z.literal("all"), z.number().int().positive()]);
export type CategoryId = z.infer<typeof CategoryIdSchema>;

export const CategorySchema = z.object({
  id: CategoryIdSchema,
  name: z.string().min(1),
  iconKey: z.enum(["zap", "coffee", "utensils", "iceCream"]),
});
export type Category = z.infer<typeof CategorySchema>;

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  price: z.number().finite().nonnegative(),
  categoryId: z.number().int().positive(),
  imageUrl: z.string().min(1).nullable().optional(),
  color: z.string().min(1),
});
export type Product = z.infer<typeof ProductSchema>;

export const CartLineSchema = z.object({
  productId: ProductSchema.shape.id,
  name: ProductSchema.shape.name,
  price: ProductSchema.shape.price,
  color: ProductSchema.shape.color,
  quantity: z.number().int().positive(),
});
export type CartLine = z.infer<typeof CartLineSchema>;

export const CartTotalsSchema = z.object({
  subtotal: z.number().finite().nonnegative(),
  tax: z.number().finite().nonnegative(),
  total: z.number().finite().nonnegative(),
  itemCount: z.number().int().nonnegative(),
});
export type CartTotals = z.infer<typeof CartTotalsSchema>;

export const TAX_RATE = 0.08 as const;

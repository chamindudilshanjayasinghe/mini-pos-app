import type { Category, Product } from "../domain/schemas";

export const CATEGORIES: readonly Category[] = [
  { id: "all", name: "All Items", iconKey: "zap" },
  { id: 1, name: "Coffee", iconKey: "coffee" },
  { id: 2, name: "Food", iconKey: "utensils" },
  { id: 3, name: "Desserts", iconKey: "iceCream" },
];

export const PRODUCTS: readonly Product[] = [
  {
    id: 1,
    name: "Caramel Macchiato",
    price: 4.5,
    categoryId: 1,
    color: "bg-amber-100",
  },
  {
    id: 2,
    name: "Iced Americano",
    price: 3.25,
    categoryId: 1,
    color: "bg-amber-50",
  },
  { id: 3, name: "Cappuccino", price: 4, categoryId: 1, color: "bg-orange-100" },
  { id: 4, name: "Avocado Toast", price: 8.5, categoryId: 2, color: "bg-green-100" },
  { id: 5, name: "Breakfast Burrito", price: 7, categoryId: 2, color: "bg-yellow-100" },
  { id: 6, name: "Club Sandwich", price: 9.5, categoryId: 2, color: "bg-orange-50" },
  { id: 7, name: "Blueberry Muffin", price: 3, categoryId: 3, color: "bg-blue-100" },
  { id: 8, name: "Cheesecake Slice", price: 5.5, categoryId: 3, color: "bg-pink-100" },
  {
    id: 9,
    name: "Chocolate Croissant",
    price: 3.75,
    categoryId: 3,
    color: "bg-stone-200",
  },
  { id: 10, name: "Espresso Double", price: 2.75, categoryId: 1, color: "bg-stone-300" },
  { id: 11, name: "Caesar Salad", price: 8, categoryId: 2, color: "bg-green-50" },
  { id: 12, name: "Fruit Parfait", price: 6, categoryId: 3, color: "bg-rose-100" },
];

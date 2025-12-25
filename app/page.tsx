'use client';
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Coffee, 
  Utensils, 
  IceCream, 
  Zap,
  CreditCard,
  Banknote,
  Receipt,
  X,
  ChefHat,
  Monitor
} from 'lucide-react';

// --- Mock Data ---
const CATEGORIES = [
  { id: 'all', name: 'All Items', icon: <Zap size={18} /> },
  { id: 'coffee', name: 'Coffee', icon: <Coffee size={18} /> },
  { id: 'food', name: 'Food', icon: <Utensils size={18} /> },
  { id: 'dessert', name: 'Desserts', icon: <IceCream size={18} /> },
];

const PRODUCTS = [
  { id: 1, name: 'Caramel Macchiato', price: 4.50, category: 'coffee', color: 'bg-amber-100' },
  { id: 2, name: 'Iced Americano', price: 3.25, category: 'coffee', color: 'bg-amber-50' },
  { id: 3, name: 'Cappuccino', price: 4.00, category: 'coffee', color: 'bg-orange-100' },
  { id: 4, name: 'Avocado Toast', price: 8.50, category: 'food', color: 'bg-green-100' },
  { id: 5, name: 'Breakfast Burrito', price: 7.00, category: 'food', color: 'bg-yellow-100' },
  { id: 6, name: 'Club Sandwich', price: 9.50, category: 'food', color: 'bg-orange-50' },
  { id: 7, name: 'Blueberry Muffin', price: 3.00, category: 'dessert', color: 'bg-blue-100' },
  { id: 8, name: 'Cheesecake Slice', price: 5.50, category: 'dessert', color: 'bg-pink-100' },
  { id: 9, name: 'Chocolate Croissant', price: 3.75, category: 'dessert', color: 'bg-stone-200' },
  { id: 10, name: 'Espresso Double', price: 2.75, category: 'coffee', color: 'bg-stone-300' },
  { id: 11, name: 'Caesar Salad', price: 8.00, category: 'food', color: 'bg-green-50' },
  { id: 12, name: 'Fruit Parfait', price: 6.00, category: 'dessert', color: 'bg-rose-100' },
];

// --- Components ---
type ProductCardProps = {
  product: {
    id: number;
    name: string;
    price: number;
    category: string;
    color: string;
  };
  addToCart: (product: any) => void;
};
const ProductCard = ({ product, addToCart }: ProductCardProps) => (
  <div 
    onClick={() => addToCart(product)}
    className="group bg-white rounded-xl shadow-sm border border-slate-200 p-4 cursor-pointer hover:shadow-md hover:border-blue-500 transition-all active:scale-95 flex flex-col justify-between h-full"
  >
    <div className={`h-32 w-full rounded-lg mb-4 ${product.color} flex items-center justify-center text-slate-500`}>
      <ChefHat size={40} className="opacity-50 group-hover:scale-110 transition-transform duration-300" />
    </div>
    <div>
      <h3 className="font-semibold text-slate-800 leading-tight mb-1">{product.name}</h3>
      <div className="flex justify-between items-center mt-2">
        <span className="font-bold text-slate-900">${product.price.toFixed(2)}</span>
        <button className="bg-slate-100 p-2 rounded-full text-blue-600 hover:bg-blue-600 hover:text-white transition-colors">
          <Plus size={16} />
        </button>
      </div>
    </div>
  </div>
);

type CartItemProps = {
  item: {
    id: number;
    name: string;
    price: number;
    quantity: number;
    color: string;
  };
  updateQuantity: (productId: number, delta: number) => void;
  removeFromCart: () => void;
};

const CartItem = ({ item, updateQuantity, removeFromCart }: CartItemProps) => (
  <div className="flex items-center justify-between p-3 mb-2 bg-white rounded-lg border border-slate-100 shadow-sm">
    <div className="flex items-center gap-3 overflow-hidden">
      <div className={`w-12 h-12 rounded-md ${item.color} shrink-0 flex items-center justify-center`}>
        <span className="font-bold text-xs text-slate-600">x{item.quantity}</span>
      </div>
      <div className="min-w-0">
        <h4 className="font-medium text-slate-800 truncate text-sm">{item.name}</h4>
        <p className="text-xs text-slate-500">${(item.price * item.quantity).toFixed(2)}</p>
      </div>
    </div>
    
    <div className="flex items-center gap-2 ml-2">
      <button 
        onClick={() => updateQuantity(item.id, -1)}
        className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 active:bg-slate-300"
      >
        <Minus size={14} />
      </button>
      <button 
        onClick={() => updateQuantity(item.id, 1)}
        className="w-7 h-7 flex items-center justify-center rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 active:bg-blue-200"
      >
        <Plus size={14} />
      </button>
    </div>
  </div>
);
type CheckoutModalProps = {
  isOpen: boolean;
  onClose: () => void;
  cart: {
    id: number;
    name: string;
    price: number;
    quantity: number;
  }[];
  totals: {
    subtotal: number;
    tax: number;
    total: number;
  };
  onConfirm: () => void;
};
const CheckoutModal = ({ isOpen, onClose, cart, totals, onConfirm }: CheckoutModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Receipt size={24} className="text-blue-400" />
            <h2 className="text-xl font-bold">Receipt Preview</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          <div className="text-center mb-6">
            <p className="font-bold text-2xl text-slate-800">MINI POS</p>
            <p className="text-sm text-slate-500">123 Commerce St, Tech City</p>
            <p className="text-xs text-slate-400 mt-1">{new Date().toLocaleString()}</p>
          </div>

          <div className="border-t border-b border-dashed border-slate-300 py-4 mb-4 space-y-2">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-slate-700">{item.quantity}x {item.name}</span>
                <span className="font-medium text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax (8%)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900 mt-4 pt-4 border-t border-slate-100">
              <span>Total</span>
              <span>${totals.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-100"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 py-3 px-4 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200"
          >
            Print & Pay
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<any[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [showMobileCart, setShowMobileCart] = useState(false);

  // Filter products
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Cart Calculations
  const totals = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    return {
      subtotal,
      tax,
      total: subtotal + tax,
      itemCount: cart.reduce((acc, item) => acc + item.quantity, 0)
    };
  }, [cart]);

  // Handlers
  const addToCart = (product:any) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId:number, delta:number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const newQty = Math.max(0, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const clearCart = () => {
    if (window.confirm('Are you sure you want to clear the cart?')) {
      setCart([]);
    }
  };

  const handleCheckout = () => {
    setCart([]);
    setIsCheckoutOpen(false);
    setShowMobileCart(false);
    // Use a small timeout to allow modal close animation if needed, or just show alert
    setTimeout(() => {
      alert("Payment Successful!");
    }, 100);
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      
      {/* --- Left Side: Menu Section --- */}
      <div className="flex-1 flex flex-col h-full min-w-0">
        
        {/* Header */}
        <header className="bg-white p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Monitor size={20} />
            </div>
            <h1 className="font-bold text-xl hidden sm:block">Mini POS</h1>
          </div>
          
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search products..."
              className="w-full bg-slate-100 border-none rounded-full py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        {/* Categories */}
        <div className="px-4 pt-4 pb-2 overflow-x-auto no-scrollbar">
          <div className="flex gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat.id 
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat.icon}
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <main className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20 md:pb-4">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} addToCart={addToCart} />
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center text-slate-400 py-20">
                <Search size={48} className="mb-4 opacity-20" />
                <p>No products found.</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* --- Right Side: Cart Section (Desktop) --- */}
      <div className={`
        fixed inset-0 md:static md:inset-auto z-40 bg-white md:w-96 border-l border-slate-200 flex flex-col transition-transform duration-300 transform 
        ${showMobileCart ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
      `}>
        {/* Mobile Header for Cart */}
        <div className="md:hidden p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h2 className="font-bold text-lg">Current Order</h2>
          <button onClick={() => setShowMobileCart(false)} className="p-2 bg-white rounded-full border border-slate-200">
            <X size={20} />
          </button>
        </div>

        {/* Desktop Header */}
        <div className="hidden md:flex p-5 border-b border-slate-100 items-center justify-between">
          <div>
            <h2 className="font-bold text-xl">Current Order</h2>
            <p className="text-sm text-slate-400">Transaction #1024</p>
          </div>
          <button onClick={clearCart} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Clear Cart">
            <Trash2 size={20} />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <ShoppingCart size={32} className="opacity-40" />
              </div>
              <p className="font-medium">Cart is empty</p>
              <p className="text-sm text-center max-w-50">Select items from the menu to start an order.</p>
            </div>
          ) : (
            cart.map(item => (
              <CartItem 
                key={item.id} 
                item={item} 
                updateQuantity={updateQuantity} 
                removeFromCart={() => updateQuantity(item.id, -item.quantity)} 
              />
            ))
          )}
        </div>

        {/* Cart Summary & Actions */}
        <div className="p-5 bg-white border-t border-slate-200 shadow-[0_-5px_20px_rgba(0,0,0,0.03)]">
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-slate-600 text-sm">
              <span>Subtotal</span>
              <span className="font-mono font-medium">${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-sm">
              <span>Tax (8%)</span>
              <span className="font-mono font-medium">${totals.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-dashed border-slate-200">
              <span className="font-bold text-lg text-slate-800">Total</span>
              <span className="font-bold text-2xl text-blue-600">${totals.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <button 
                disabled={cart.length === 0}
                className="col-span-1 flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <CreditCard size={20} className="mb-1" />
                <span className="text-xs font-semibold">Card</span>
             </button>
             <button 
                disabled={cart.length === 0}
                className="col-span-1 flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Banknote size={20} className="mb-1" />
                <span className="text-xs font-semibold">Cash</span>
             </button>
             <button 
                onClick={() => setIsCheckoutOpen(true)}
                disabled={cart.length === 0}
                className="col-span-2 py-4 bg-slate-900 text-white rounded-xl font-bold text-lg shadow-lg hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Charge ${totals.total.toFixed(2)}
              </button>
          </div>
        </div>
      </div>

      {/* --- Mobile Cart Toggle --- */}
      {!showMobileCart && cart.length > 0 && (
        <div className="md:hidden fixed bottom-4 left-4 right-4 z-30">
          <button 
            onClick={() => setShowMobileCart(true)}
            className="w-full bg-slate-900 text-white p-4 rounded-xl shadow-xl flex items-center justify-between animate-in slide-in-from-bottom-5 fade-in duration-300"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 px-3 py-1 rounded-full text-sm font-bold">
                {totals.itemCount}
              </div>
              <span className="font-semibold">View Order</span>
            </div>
            <span className="font-bold text-lg">${totals.total.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Modals */}
      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
        cart={cart} 
        totals={totals}
        onConfirm={handleCheckout}
      />
      
    </div>
  );
}
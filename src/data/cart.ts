/* Cart Store - client-side cart management using localStorage */

export interface CartItem {
  productId: string;
  slug: string;
  displayName: string;
  brand: string;
  imageUrl: string;
  packSize: number;
  price: number;
  unitPrice: number;
  quantity: number;
}

const CART_KEY = "vapeskaufen_cart";

function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart: CartItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent("cart-updated", { detail: cart }));
}

export function addToCart(item: Omit<CartItem, "quantity">, qty = 1): void {
  const cart = getCart();
  const key = `${item.productId}-${item.packSize}`;
  const existing = cart.find(
    (c) => `${c.productId}-${c.packSize}` === key
  );
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({ ...item, quantity: qty });
  }
  saveCart(cart);
}

export function removeFromCart(productId: string, packSize: number): void {
  const cart = getCart().filter(
    (c) => !(c.productId === productId && c.packSize === packSize)
  );
  saveCart(cart);
}

export function updateQuantity(
  productId: string,
  packSize: number,
  quantity: number
): void {
  const cart = getCart();
  const item = cart.find(
    (c) => c.productId === productId && c.packSize === packSize
  );
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId, packSize);
      return;
    }
    item.quantity = quantity;
    saveCart(cart);
  }
}

export function getCartItems(): CartItem[] {
  return getCart();
}

export function getCartCount(): number {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartTotal(): number {
  return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function clearCart(): void {
  saveCart([]);
}

export function formatPrice(price: number): string {
  return price.toFixed(2).replace(".", ",") + " €";
}

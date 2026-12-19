import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'nova_guest_cart';

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const syncGuestItemsAndLoad = useCallback(async () => {
    setCartLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        for (const item of guestItems) {
          if (item.product?._id && item.quantity > 0) {
            try {
              await cartService.addToCart(item.product._id, item.quantity);
            } catch {
              // Ignore individual stock/unavailable errors during merge
            }
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const data = await cartService.getCart();
      setItems(data.cart?.items || []);
    } catch (err) {
      showToast(err.message || 'Failed to load cart', 'error');
    } finally {
      setCartLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated) {
      syncGuestItemsAndLoad();
    } else {
      setItems(readGuestCart());
    }
  }, [isAuthenticated, authLoading, syncGuestItemsAndLoad]);

  const addToCart = async (product, quantity = 1) => {
    if (!product || !product._id) return false;

    if (product.stock < 1) {
      showToast('This product is out of stock', 'error');
      return false;
    }

    if (isAuthenticated) {
      try {
        const data = await cartService.addToCart(product._id, quantity);
        setItems(data.cart?.items || []);
        showToast(`${product.name} added to cart`, 'success');
        setIsDrawerOpen(true);
        return true;
      } catch (err) {
        showToast(err.message || 'Could not add item to cart', 'error');
        return false;
      }
    }

    const current = readGuestCart();
    const existingIdx = current.findIndex((i) => i.product._id === product._id);
    if (existingIdx > -1) {
      const nextQty = current[existingIdx].quantity + quantity;
      if (nextQty > product.stock) {
        showToast(`Only ${product.stock} unit(s) available in stock`, 'error');
        return false;
      }
      current[existingIdx] = {
        ...current[existingIdx],
        product,
        quantity: nextQty,
      };
    } else {
      if (quantity > product.stock) {
        showToast(`Only ${product.stock} unit(s) available in stock`, 'error');
        return false;
      }
      current.push({ product, quantity });
    }

    writeGuestCart(current);
    setItems([...current]);
    showToast(`${product.name} added to cart`, 'success');
    setIsDrawerOpen(true);
    return true;
  };

  const updateQuantity = async (productId, quantity) => {
    if (isAuthenticated) {
      try {
        const data = await cartService.updateCartItem(productId, quantity);
        setItems(data.cart?.items || []);
        return true;
      } catch (err) {
        showToast(err.message || 'Could not update quantity', 'error');
        return false;
      }
    }

    const current = readGuestCart();
    const target = current.find((i) => i.product._id === productId);
    if (!target) return false;

    if (quantity <= 0) {
      const filtered = current.filter((i) => i.product._id !== productId);
      writeGuestCart(filtered);
      setItems(filtered);
      return true;
    }

    if (quantity > target.product.stock) {
      showToast(`Only ${target.product.stock} unit(s) available in stock`, 'error');
      return false;
    }

    const updated = current.map((i) =>
      i.product._id === productId ? { ...i, quantity } : i
    );
    writeGuestCart(updated);
    setItems(updated);
    return true;
  };

  const removeItem = async (productId) => {
    if (isAuthenticated) {
      try {
        const data = await cartService.removeFromCart(productId);
        setItems(data.cart?.items || []);
        showToast('Item removed from cart', 'info');
        return true;
      } catch (err) {
        showToast(err.message || 'Could not remove item', 'error');
        return false;
      }
    }

    const filtered = readGuestCart().filter((i) => i.product._id !== productId);
    writeGuestCart(filtered);
    setItems(filtered);
    showToast('Item removed from cart', 'info');
    return true;
  };

  const clearCart = useCallback(() => {
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await cartService.getCart();
      setItems(data.cart?.items || []);
    } catch {
      // Ignore refresh error
    }
  }, [isAuthenticated]);

  const subtotal = useMemo(
    () =>
      Number(
        items
          .reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0)
          .toFixed(2)
      ),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        itemCount,
        cartLoading,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
};

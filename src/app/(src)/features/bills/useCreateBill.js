import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllMenuItems } from '../../services/menuService';
import { getAllRecipes } from '../../services/recipeService';
import { createBill, PAYMENT_METHODS } from '../../services/billService';

/**
 * Custom hook encapsulating menu loading, cart management, payment selection,
 * and bill creation against POST /api/bills/create.
 */
export function useCreateBill() {
  const { token } = useAuth();

  // Menu & recipe reference state
  const [menuItems, setMenuItems] = useState([]);
  const [recipeMenuItemIds, setRecipeMenuItemIds] = useState(() => new Set());
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Cart state: Map-like object keyed by menu_item_id
  const [cart, setCart] = useState({});
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);

  // Checkout & submission state
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const fetchCatalog = useCallback(async () => {
    setMenuLoading(true);
    setMenuError(null);

    try {
      const [menuRes, recipeRes] = await Promise.allSettled([
        getAllMenuItems(token),
        getAllRecipes(token),
      ]);

      if (menuRes.status !== 'fulfilled') {
        throw new Error(
          menuRes.reason?.message || 'Unable to load menu items.'
        );
      }

      if (menuRes.value?.success === false) {
        throw new Error(
          menuRes.value?.message || 'Failed to fetch menu items.'
        );
      }

      setMenuItems(Array.isArray(menuRes.value?.data) ? menuRes.value.data : []);

      if (
        recipeRes.status === 'fulfilled' &&
        Array.isArray(recipeRes.value?.data)
      ) {
        setRecipeMenuItemIds(
          new Set(recipeRes.value.data.map((r) => r.menu_item_id))
        );
      }
    } catch (err) {
      setMenuError(err.message || 'Unable to load menu items.');
    } finally {
      setMenuLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const menuNameById = useMemo(() => {
    const map = {};
    for (const item of menuItems) {
      map[item.id] = item.name;
    }
    return map;
  }, [menuItems]);

  const filteredMenuItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return menuItems;
    return menuItems.filter(
      (item) =>
        String(item.name || '')
          .toLowerCase()
          .includes(query) || String(item.id).includes(query)
    );
  }, [menuItems, searchQuery]);

  const addToCart = useCallback((menuItem) => {
    setSubmitError(null);
    setCart((prev) => {
      const existing = prev[menuItem.id];
      const nextQty = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [menuItem.id]: {
          menu_item_id: menuItem.id,
          name: menuItem.name,
          selling_price: menuItem.selling_price,
          quantity: nextQty,
        },
      };
    });
  }, []);

  const decrementFromCart = useCallback((menuItemId) => {
    setSubmitError(null);
    setCart((prev) => {
      const existing = prev[menuItemId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const next = { ...prev };
        delete next[menuItemId];
        return next;
      }
      return {
        ...prev,
        [menuItemId]: {
          ...existing,
          quantity: existing.quantity - 1,
        },
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
    setSubmitError(null);
  }, []);

  const cartItems = useMemo(() => Object.values(cart), [cart]);

  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const estimatedTotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Number(item.selling_price || 0) * item.quantity,
        0
      ),
    [cartItems]
  );

  const openCheckoutModal = useCallback(() => {
    setSubmitError(null);
    setCheckoutModalVisible(true);
  }, []);

  const closeCheckoutModal = useCallback(() => {
    if (submitLoading) return;
    setSubmitError(null);
    setCheckoutModalVisible(false);
  }, [submitLoading]);

  const closeReceipt = useCallback(() => {
    setReceipt(null);
  }, []);

  const submitBill = useCallback(async () => {
    if (cartItems.length === 0) {
      setSubmitError('Add at least one menu item to create a bill.');
      return null;
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      setSubmitError('Select a valid payment method.');
      return null;
    }

    setSubmitLoading(true);
    setSubmitError(null);

    const payload = {
      items: cartItems.map((item) => ({
        menu_item_id: Number(item.menu_item_id),
        quantity: Number(item.quantity),
      })),
      payment_method: paymentMethod,
    };

    try {
      const response = await createBill(payload, token);
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to create bill.');
      }

      setReceipt(response.data || null);
      setCart({});
      setCheckoutModalVisible(false);
      return response.data;
    } catch (err) {
      setSubmitError(err.message || 'Unable to create bill.');
      return null;
    } finally {
      setSubmitLoading(false);
    }
  }, [cartItems, paymentMethod, token]);

  return {
    menuItems: filteredMenuItems,
    totalMenuCount: menuItems.length,
    recipeMenuItemIds,
    menuNameById,
    menuLoading,
    menuError,
    searchQuery,
    setSearchQuery,
    fetchCatalog,
    cart,
    cartItems,
    totalItemCount,
    estimatedTotal,
    addToCart,
    decrementFromCart,
    clearCart,
    paymentMethod,
    setPaymentMethod,
    checkoutModalVisible,
    openCheckoutModal,
    closeCheckoutModal,
    submitLoading,
    submitError,
    submitBill,
    receipt,
    closeReceipt,
  };
}

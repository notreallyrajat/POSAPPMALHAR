import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllMenuItems } from '../../services/menuService';
import { getAllRecipes } from '../../services/recipeService';
import { getAllInventoryItems } from '../../services/inventoryService';
import { getAllBills } from '../../services/billService';
import { getBillTotal } from '../bills/useBills';

export const DATABASE_TABS = ['ALL', 'MENU', 'RECIPES', 'INVENTORY', 'BILLS'];

const unwrapList = (settledResult, key) => {
  if (settledResult.status !== 'fulfilled') {
    return { items: [], error: settledResult.reason?.message || 'Fetch failed' };
  }

  const payload = settledResult.value;
  if (payload?.success === false) {
    return { items: [], error: payload?.message || 'Request failed' };
  }

  const list = Array.isArray(payload?.[key])
    ? payload[key]
    : Array.isArray(payload?.data)
      ? payload.data
      : [];

  return { items: list, error: null };
};

/**
 * Fetches all 4 database collections (menu items, recipes, inventory, bills)
 * in parallel and provides unified filtering, search, and summary metrics.
 */
export function useDatabaseOverview() {
  const { token } = useAuth();

  const [menuItems, setMenuItems] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [bills, setBills] = useState([]);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);

    try {
      const [menuRes, recipeRes, invRes, billRes] = await Promise.allSettled([
        getAllMenuItems(token),
        getAllRecipes(token),
        getAllInventoryItems(token),
        getAllBills(token),
      ]);

      const menuData = unwrapList(menuRes, 'data');
      const recipeData = unwrapList(recipeRes, 'data');
      const invData = unwrapList(invRes, 'items');
      const billData = unwrapList(billRes, 'data');

      setMenuItems(menuData.items);
      setRecipes(recipeData.items);
      setInventoryItems(invData.items);
      setBills(billData.items);

      const nextErrors = {};
      if (menuData.error) nextErrors.menu = menuData.error;
      if (recipeData.error) nextErrors.recipes = recipeData.error;
      if (invData.error) nextErrors.inventory = invData.error;
      if (billData.error) nextErrors.bills = billData.error;
      setErrors(nextErrors);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const query = searchQuery.trim().toLowerCase();

  const filteredMenu = useMemo(() => {
    if (!query) return menuItems;
    return menuItems.filter(
      (item) =>
        String(item.name || '')
          .toLowerCase()
          .includes(query) || String(item.id).includes(query)
    );
  }, [menuItems, query]);

  const filteredRecipes = useMemo(() => {
    if (!query) return recipes;
    return recipes.filter((recipe) => {
      const dishName = String(recipe.menuItem?.name || '').toLowerCase();
      const idMatch = String(recipe.id).includes(query);
      const ingredientMatch = Array.isArray(recipe.recipeItems)
        ? recipe.recipeItems.some((ri) =>
            String(ri.inventory?.item_name || '')
              .toLowerCase()
              .includes(query)
          )
        : false;
      return dishName.includes(query) || idMatch || ingredientMatch;
    });
  }, [recipes, query]);

  const filteredInventory = useMemo(() => {
    if (!query) return inventoryItems;
    return inventoryItems.filter(
      (item) =>
        String(item.item_name || '')
          .toLowerCase()
          .includes(query) ||
        String(item.unit || '')
          .toLowerCase()
          .includes(query) ||
        String(item.type || '')
          .toLowerCase()
          .includes(query) ||
        String(item.id).includes(query)
    );
  }, [inventoryItems, query]);

  const filteredBills = useMemo(() => {
    if (!query) return bills;
    return bills.filter((bill) => {
      const idMatch = String(bill.id ?? '').includes(query);
      const paymentMatch = String(
        bill.payment_method ?? bill.payment_mode ?? ''
      )
        .toLowerCase()
        .includes(query);
      const statusMatch = String(bill.payment_status ?? bill.status ?? '')
        .toLowerCase()
        .includes(query);
      const itemMatch = Array.isArray(bill.items)
        ? bill.items.some((bi) =>
            String(bi.menu_item_name || '')
              .toLowerCase()
              .includes(query)
          )
        : false;
      return idMatch || paymentMatch || statusMatch || itemMatch;
    });
  }, [bills, query]);

  const totalSales = useMemo(
    () => bills.reduce((sum, bill) => sum + getBillTotal(bill), 0),
    [bills]
  );

  const counts = useMemo(
    () => ({
      ALL:
        menuItems.length +
        recipes.length +
        inventoryItems.length +
        bills.length,
      MENU: menuItems.length,
      RECIPES: recipes.length,
      INVENTORY: inventoryItems.length,
      BILLS: bills.length,
    }),
    [menuItems.length, recipes.length, inventoryItems.length, bills.length]
  );

  return {
    loading,
    errors,
    lastUpdated,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    fetchAll,
    menuItems: filteredMenu,
    recipes: filteredRecipes,
    inventoryItems: filteredInventory,
    bills: filteredBills,
    counts,
    totalSales,
  };
}

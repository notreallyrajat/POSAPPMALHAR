import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllRecipes, createRecipe } from '../../services/recipeService';
import { getAllMenuItems } from '../../services/menuService';
import { getAllInventoryItems } from '../../services/inventoryService';

const createEmptyIngredient = () => ({
  key: `${Date.now()}-${Math.random()}`,
  inventory_id: null,
  qty_required: '',
});

/**
 * Custom hook encapsulating state, validation, and API operations
 * for fetching and creating recipes.
 */
export function useRecipes() {
  const { token } = useAuth();

  // Recipes list state
  const [recipes, setRecipes] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerMessage, setBannerMessage] = useState(null);

  // Reference data for creating a recipe
  const [menuItems, setMenuItems] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(false);

  // Create modal state
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [selectedMenuItemId, setSelectedMenuItemId] = useState(null);
  const [ingredients, setIngredients] = useState([createEmptyIngredient()]);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState(null);

  const fetchRecipes = useCallback(async () => {
    setListLoading(true);
    setListError(null);

    try {
      const response = await getAllRecipes(token);
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to fetch recipes.');
      }
      setRecipes(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setListError(err.message || 'Unable to load recipes.');
    } finally {
      setListLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  const fetchFormOptions = useCallback(async () => {
    setOptionsLoading(true);
    try {
      const [menuRes, invRes] = await Promise.all([
        getAllMenuItems(token),
        getAllInventoryItems(token),
      ]);
      setMenuItems(Array.isArray(menuRes?.data) ? menuRes.data : []);
      setInventoryItems(Array.isArray(invRes?.items) ? invRes.items : []);
    } catch (err) {
      setCreateError(err.message || 'Failed to load menu or inventory options.');
    } finally {
      setOptionsLoading(false);
    }
  }, [token]);

  const recipeMenuItemIds = useMemo(
    () => new Set(recipes.map((r) => r.menu_item_id)),
    [recipes]
  );

  const filteredRecipes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return recipes;

    return recipes.filter((recipe) => {
      const menuName = String(recipe.menuItem?.name || '').toLowerCase();
      const recipeIdMatch = String(recipe.id).includes(query);
      const ingredientMatch = Array.isArray(recipe.recipeItems)
        ? recipe.recipeItems.some((ri) =>
            String(ri.inventory?.item_name || '')
              .toLowerCase()
              .includes(query)
          )
        : false;

      return menuName.includes(query) || recipeIdMatch || ingredientMatch;
    });
  }, [recipes, searchQuery]);

  const openCreateModal = useCallback(() => {
    setSelectedMenuItemId(null);
    setIngredients([createEmptyIngredient()]);
    setCreateError(null);
    setBannerMessage(null);
    setCreateModalVisible(true);
    fetchFormOptions();
  }, [fetchFormOptions]);

  const closeCreateModal = useCallback(() => {
    setSelectedMenuItemId(null);
    setIngredients([createEmptyIngredient()]);
    setCreateError(null);
    setCreateModalVisible(false);
  }, []);

  const addIngredientRow = useCallback(() => {
    setIngredients((prev) => [...prev, createEmptyIngredient()]);
    setCreateError(null);
  }, []);

  const removeIngredientRow = useCallback((key) => {
    setIngredients((prev) =>
      prev.length > 1 ? prev.filter((row) => row.key !== key) : prev
    );
    setCreateError(null);
  }, []);

  const updateIngredientInventory = useCallback((key, inventoryId) => {
    setIngredients((prev) =>
      prev.map((row) =>
        row.key === key ? { ...row, inventory_id: inventoryId } : row
      )
    );
    setCreateError(null);
  }, []);

  const updateIngredientQty = useCallback((key, qty) => {
    setIngredients((prev) =>
      prev.map((row) =>
        row.key === key ? { ...row, qty_required: qty } : row
      )
    );
    setCreateError(null);
  }, []);

  const validateCreate = useCallback(() => {
    if (!selectedMenuItemId) {
      return 'Please select a menu item.';
    }

    if (!ingredients.length) {
      return 'At least one ingredient is required.';
    }

    const seenIds = new Set();

    for (let i = 0; i < ingredients.length; i += 1) {
      const row = ingredients[i];
      if (!row.inventory_id) {
        return `Select an inventory item for ingredient #${i + 1}.`;
      }

      if (seenIds.has(row.inventory_id)) {
        return 'Duplicate inventory items are not allowed.';
      }
      seenIds.add(row.inventory_id);

      const trimmedQty = String(row.qty_required || '').trim();
      const numQty = Number(trimmedQty);
      if (!trimmedQty || !Number.isFinite(numQty) || numQty <= 0) {
        return `Enter a valid positive quantity for ingredient #${i + 1}.`;
      }

      if (!/^\d+(\.\d{1,3})?$/.test(trimmedQty)) {
        return `Ingredient #${i + 1} quantity can have at most 3 decimal places.`;
      }
    }

    return null;
  }, [selectedMenuItemId, ingredients]);

  const submitRecipe = useCallback(async () => {
    const validationError = validateCreate();
    if (validationError) {
      setCreateError(validationError);
      return null;
    }

    setCreateLoading(true);
    setCreateError(null);

    const payload = {
      menu_item_id: selectedMenuItemId,
      ingredients: ingredients.map((row) => ({
        inventory_id: row.inventory_id,
        qty_required: String(row.qty_required).trim(),
      })),
    };

    try {
      const response = await createRecipe(payload, token);
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to create recipe.');
      }

      setCreateModalVisible(false);
      setSelectedMenuItemId(null);
      setIngredients([createEmptyIngredient()]);
      setBannerMessage(response.message || 'Recipe created successfully.');
      await fetchRecipes();
      return response;
    } catch (err) {
      setCreateError(err.message || 'Failed to create recipe.');
      return null;
    } finally {
      setCreateLoading(false);
    }
  }, [selectedMenuItemId, ingredients, token, validateCreate, fetchRecipes]);

  return {
    recipes: filteredRecipes,
    totalCount: recipes.length,
    listLoading,
    listError,
    searchQuery,
    setSearchQuery,
    fetchRecipes,
    bannerMessage,
    clearBanner: () => setBannerMessage(null),
    // Create modal
    createModalVisible,
    openCreateModal,
    closeCreateModal,
    menuItems,
    inventoryItems,
    recipeMenuItemIds,
    optionsLoading,
    selectedMenuItemId,
    setSelectedMenuItemId,
    ingredients,
    addIngredientRow,
    removeIngredientRow,
    updateIngredientInventory,
    updateIngredientQty,
    createLoading,
    createError,
    submitRecipe,
  };
}

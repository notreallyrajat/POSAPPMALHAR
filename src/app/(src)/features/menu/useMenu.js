import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getAllMenuItems,
  createMenuItem,
  deleteMenuItem,
} from '../../services/menuService';

/**
 * Custom hook encapsulating state, validation, and API operations
 * for fetching, creating, and deleting menu items.
 */
export function useMenu() {
  const { token } = useAuth();

  // List state
  const [items, setItems] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerMessage, setBannerMessage] = useState(null);

  // Create modal state
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState(null);

  // Selected item modal (delete) state
  const [selectedItem, setSelectedItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const fetchMenuItems = useCallback(async () => {
    setListLoading(true);
    setListError(null);

    try {
      const response = await getAllMenuItems(token);
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to fetch menu items.');
      }
      setItems(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setListError(err.message || 'Unable to load menu items.');
    } finally {
      setListLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMenuItems();
  }, [fetchMenuItems]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;
    return items.filter(
      (item) =>
        String(item.name || '').toLowerCase().includes(query) ||
        String(item.id).includes(query)
    );
  }, [items, searchQuery]);

  const validateCreate = useCallback(() => {
    const trimmedName = name.trim();
    const trimmedPrice = sellingPrice.trim();

    if (!trimmedName) {
      return 'Menu item name is required.';
    }

    const numericPrice = Number(trimmedPrice);
    if (!trimmedPrice || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      return 'Selling price must be a positive number.';
    }

    if (!/^\d+(\.\d{1,2})?$/.test(trimmedPrice)) {
      return 'Selling price can have at most 2 decimal places.';
    }

    return null;
  }, [name, sellingPrice]);

  const openCreateModal = useCallback(() => {
    setName('');
    setSellingPrice('');
    setCreateError(null);
    setBannerMessage(null);
    setCreateModalVisible(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    setName('');
    setSellingPrice('');
    setCreateError(null);
    setCreateModalVisible(false);
  }, []);

  const submitMenuItem = useCallback(async () => {
    const validationError = validateCreate();
    if (validationError) {
      setCreateError(validationError);
      return null;
    }

    setCreateLoading(true);
    setCreateError(null);

    const payload = {
      name: name.trim(),
      selling_price: sellingPrice.trim(),
    };

    try {
      const response = await createMenuItem(payload, token);
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to create menu item.');
      }

      setCreateModalVisible(false);
      setName('');
      setSellingPrice('');
      setBannerMessage(response.message || 'Menu item created successfully.');
      await fetchMenuItems();
      return response;
    } catch (err) {
      setCreateError(err.message || 'Something went wrong.');
      return null;
    } finally {
      setCreateLoading(false);
    }
  }, [name, sellingPrice, token, validateCreate, fetchMenuItems]);

  const openItemModal = useCallback((item) => {
    setSelectedItem(item);
    setConfirmDelete(false);
    setDeleteError(null);
    setBannerMessage(null);
  }, []);

  const closeItemModal = useCallback(() => {
    setSelectedItem(null);
    setConfirmDelete(false);
    setDeleteError(null);
  }, []);

  const removeMenuItem = useCallback(async () => {
    if (!selectedItem) return null;

    setDeleteLoading(true);
    setDeleteError(null);

    try {
      const response = await deleteMenuItem(selectedItem.id, token);
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to delete menu item.');
      }

      setSelectedItem(null);
      setConfirmDelete(false);
      setBannerMessage(response.message || 'Menu item deleted successfully.');
      await fetchMenuItems();
      return response;
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete menu item.');
      return null;
    } finally {
      setDeleteLoading(false);
    }
  }, [selectedItem, token, fetchMenuItems]);

  return {
    items: filteredItems,
    totalCount: items.length,
    listLoading,
    listError,
    searchQuery,
    setSearchQuery,
    fetchMenuItems,
    bannerMessage,
    clearBanner: () => setBannerMessage(null),
    // Create modal
    createModalVisible,
    openCreateModal,
    closeCreateModal,
    name,
    setName,
    sellingPrice,
    setSellingPrice,
    createLoading,
    createError,
    clearCreateError: () => setCreateError(null),
    submitMenuItem,
    // Item modal (delete)
    selectedItem,
    openItemModal,
    closeItemModal,
    confirmDelete,
    setConfirmDelete,
    deleteLoading,
    deleteError,
    removeMenuItem,
  };
}

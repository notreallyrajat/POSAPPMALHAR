import { useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useFetchInventory } from './useFetchInventory';
import { useCreateInventory } from './useCreateInventory';
import { useAddInventoryQuantity } from './useAddInventoryQuantity';
import { useDeleteInventory } from './useDeleteInventory';

/**
 * Orchestrator hook composing separate inventory operation hooks
 * and managing the selected item / modal UI state.
 */
export function useInventory() {
  const { token } = useAuth();

  const [selectedItem, setSelectedItem] = useState(null);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [bannerMessage, setBannerMessage] = useState(null);

  const fetchHook = useFetchInventory(token);

  const createHook = useCreateInventory(token, async (response) => {
    setCreateModalVisible(false);
    setBannerMessage(
      response.message || 'Inventory item created successfully.'
    );
    await fetchHook.fetchInventoryItems();
  });

  const addQtyHook = useAddInventoryQuantity(token, async (response) => {
    if (response.item) {
      setSelectedItem(response.item);
    }
    setBannerMessage(
      response.message || 'Inventory quantity updated successfully.'
    );
    await fetchHook.fetchInventoryItems();
  });

  const deleteHook = useDeleteInventory(token, async (response) => {
    setConfirmDelete(false);
    setSelectedItem(null);
    setBannerMessage(
      response.message || 'Inventory item deleted successfully.'
    );
    await fetchHook.fetchInventoryItems();
  });

  const openItemModal = useCallback(
    (item) => {
      setSelectedItem(item);
      setConfirmDelete(false);
      addQtyHook.reset();
      deleteHook.clearError();
      setBannerMessage(null);
    },
    [addQtyHook, deleteHook]
  );

  const closeItemModal = useCallback(() => {
    setSelectedItem(null);
    setConfirmDelete(false);
    addQtyHook.reset();
    deleteHook.clearError();
  }, [addQtyHook, deleteHook]);

  const openCreateModal = useCallback(() => {
    createHook.resetForm();
    setBannerMessage(null);
    setCreateModalVisible(true);
  }, [createHook]);

  const closeCreateModal = useCallback(() => {
    createHook.resetForm();
    setCreateModalVisible(false);
  }, [createHook]);

  return {
    // List
    items: fetchHook.items,
    listLoading: fetchHook.loading,
    listError: fetchHook.error,
    fetchInventoryItems: fetchHook.fetchInventoryItems,
    // Banner
    bannerMessage,
    clearBanner: () => setBannerMessage(null),
    // Selected item modal (Add Qty + Delete)
    selectedItem,
    openItemModal,
    closeItemModal,
    confirmDelete,
    setConfirmDelete,
    addQtyHook,
    deleteHook,
    // Create modal
    createModalVisible,
    openCreateModal,
    closeCreateModal,
    createHook,
  };
}

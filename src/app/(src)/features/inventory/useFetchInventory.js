import { useState, useCallback, useEffect } from 'react';
import { getAllInventoryItems } from '../../services/inventoryService';

/**
 * Logic hook for fetching all inventory items.
 */
export function useFetchInventory(token) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchInventoryItems = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getAllInventoryItems(token);

      if (!response?.success) {
        throw new Error(
          response?.message || 'Failed to fetch inventory items.'
        );
      }

      setItems(Array.isArray(response.items) ? response.items : []);
      return response;
    } catch (err) {
      setError(err.message || 'Something went wrong.');
      return null;
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchInventoryItems();
  }, [fetchInventoryItems]);

  return {
    items,
    loading,
    error,
    fetchInventoryItems,
  };
}

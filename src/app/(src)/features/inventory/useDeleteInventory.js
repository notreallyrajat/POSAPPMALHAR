import { useState, useCallback } from 'react';
import { deleteInventoryItem } from '../../services/inventoryService';

/**
 * Logic hook for deleting an inventory item.
 */
export function useDeleteInventory(token, onSuccess) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const submitDelete = useCallback(
    async (itemId) => {
      const parsedId = Number(itemId);
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        setError('Invalid inventory item ID.');
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await deleteInventoryItem(parsedId, token);

        if (!response?.success) {
          throw new Error(
            response?.message || 'Failed to delete inventory item.'
          );
        }

        if (onSuccess) {
          await onSuccess(response);
        }
        return response;
      } catch (err) {
        setError(err.message || 'Something went wrong.');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [token, onSuccess]
  );

  return {
    loading,
    error,
    clearError,
    submitDelete,
  };
}

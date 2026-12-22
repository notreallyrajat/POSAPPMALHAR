import { useState, useCallback } from 'react';
import { addInventoryQuantity } from '../../services/inventoryService';

const MAX_3_DECIMALS_REGEX = /^\d+(\.\d{1,3})?$/;

/**
 * Logic hook for adding quantity to an existing inventory item.
 */
export function useAddInventoryQuantity(token, onSuccess) {
  const [addQty, setAddQty] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setAddQty('');
    setError(null);
  }, []);

  const submitAddQuantity = useCallback(
    async (itemId) => {
      const parsedId = Number(itemId);
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        setError('Invalid inventory item ID.');
        return null;
      }

      const rawQty = addQty.trim();
      const numericQty = Number(rawQty);

      if (!rawQty || !Number.isFinite(numericQty) || numericQty <= 0) {
        setError('Quantity must be greater than zero.');
        return null;
      }

      if (!MAX_3_DECIMALS_REGEX.test(rawQty)) {
        setError('Quantity can have a maximum of 3 decimal places.');
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await addInventoryQuantity(parsedId, rawQty, token);

        if (!response?.success) {
          throw new Error(
            response?.message || 'Failed to update inventory quantity.'
          );
        }

        setAddQty('');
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
    [addQty, token, onSuccess]
  );

  return {
    addQty,
    setAddQty,
    loading,
    error,
    clearError,
    reset,
    submitAddQuantity,
  };
}

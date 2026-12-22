import { useState, useCallback } from 'react';
import {
  INVENTORY_UNITS,
  INVENTORY_TYPES,
  createInventoryItem,
} from '../../services/inventoryService';

/**
 * Logic hook for creating a new inventory item.
 */
export function useCreateInventory(token, onSuccess) {
  const [itemName, setItemName] = useState('');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState(INVENTORY_UNITS[0]);
  const [type, setType] = useState(INVENTORY_TYPES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const resetForm = useCallback(() => {
    setItemName('');
    setQty('');
    setUnit(INVENTORY_UNITS[0]);
    setType(INVENTORY_TYPES[0]);
    setError(null);
  }, []);

  const submitCreate = useCallback(async () => {
    const cleanName = itemName.trim();
    const rawQty = qty.trim();
    const numericQty = Number(rawQty);

    if (!cleanName) {
      setError('Item name cannot be empty.');
      return null;
    }

    if (rawQty === '' || !Number.isFinite(numericQty) || numericQty < 0) {
      setError('Quantity must be a valid non-negative number.');
      return null;
    }

    if (!INVENTORY_UNITS.includes(unit)) {
      setError('Invalid inventory unit.');
      return null;
    }

    if (!INVENTORY_TYPES.includes(type)) {
      setError('Invalid inventory type.');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await createInventoryItem(
        {
          item_name: cleanName,
          qty: numericQty,
          unit,
          type,
        },
        token
      );

      if (!response?.success) {
        throw new Error(
          response?.message || 'Failed to create inventory item.'
        );
      }

      resetForm();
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
  }, [itemName, qty, unit, type, token, onSuccess, resetForm]);

  return {
    itemName,
    setItemName,
    qty,
    setQty,
    unit,
    setUnit,
    type,
    setType,
    loading,
    error,
    clearError,
    resetForm,
    submitCreate,
  };
}

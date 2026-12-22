import API from './api';

export const INVENTORY_UNITS = ['KG', 'GRAM', 'LITRE', 'ML', 'PIECE'];
export const INVENTORY_TYPES = ['RAW_MATERIAL', 'PACKAGED_GOOD'];

// TODO: Update with your actual Node.js inventory routes
export const INVENTORY_ENDPOINTS = {
  LIST: 'api/inventory',
  CREATE: 'api/inventory/create',
  ADD_QUANTITY: (id) => `api/inventory/${id}/add-quantity`,
  DELETE: (id) => `api/inventory/${id}/delete`,
};

const authConfig = (token) =>
  token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

const handleApiError = (error, fallbackMessage) => {
  if (error.response) {
    throw new Error(error.response.data?.message || fallbackMessage);
  }

  if (error.request) {
    throw new Error('Unable to connect to the server. Check your network.');
  }

  throw new Error('Something went wrong.');
};

/**
 * GET — Fetch all inventory items.
 * Response: { success, message, count, items }
 */
export const getAllInventoryItems = async (token) => {
  try {
    const response = await API.get(
      INVENTORY_ENDPOINTS.LIST,
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to fetch inventory items');
  }
};

/**
 * POST — Create a new inventory item.
 * Payload: { item_name, qty, unit, type }
 * Response: { success, message, item }
 */
export const createInventoryItem = async (payload, token) => {
  try {
    const response = await API.post(
      INVENTORY_ENDPOINTS.CREATE,
      payload,
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to create inventory item');
  }
};

/**
 * POST — Atomically add quantity to an existing inventory item.
 * Payload: { qty }
 * Response: { success, message, item }
 */
export const addInventoryQuantity = async (id, qty, token) => {
  try {
    const response = await API.post(
      INVENTORY_ENDPOINTS.ADD_QUANTITY(id),
      { qty },
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to update inventory quantity');
  }
};

/**
 * POST — Delete an inventory item by ID.
 * Response: { success, message, deletedItem: { id, item_name } }
 */
export const deleteInventoryItem = async (id, token) => {
  try {
    const response = await API.post(
      INVENTORY_ENDPOINTS.DELETE(id),
      {},
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to delete inventory item');
  }
};

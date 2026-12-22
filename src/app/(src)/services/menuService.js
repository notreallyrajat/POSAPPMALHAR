import API from './api';

export const MENU_ENDPOINTS = {
  LIST: 'api/menu',
  CREATE_ITEM: 'api/menu/create',
  DELETE_ITEM: (id) => `api/menu/${id}`,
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
 * GET — Fetch all menu items.
 * Response: { success, message, count, data: Array<{ id, name, selling_price }> }
 */
export const getAllMenuItems = async (token) => {
  try {
    const response = await API.get(MENU_ENDPOINTS.LIST, authConfig(token));
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to fetch menu items');
  }
};

/**
 * POST — Create a menu item.
 * Payload: { name: string, selling_price: string }
 * Response: { success, message, data: { id, name, selling_price } }
 */
export const createMenuItem = async (payload, token) => {
  try {
    const response = await API.post(
      MENU_ENDPOINTS.CREATE_ITEM,
      payload,
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to create menu item');
  }
};

/**
 * DELETE — Delete a menu item by ID.
 * Response: { success, message }
 */
export const deleteMenuItem = async (id, token) => {
  try {
    const response = await API.delete(
      MENU_ENDPOINTS.DELETE_ITEM(id),
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to delete menu item');
  }
};

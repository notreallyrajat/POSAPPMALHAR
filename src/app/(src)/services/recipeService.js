import API from './api';

export const RECIPE_ENDPOINTS = {
  LIST: 'api/recipe',
  CREATE: 'api/recipe/create',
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
 * GET — Fetch all recipes with their menuItem and recipeItems (including inventory).
 * Response: { success, message, count, data: Array<Recipe> }
 */
export const getAllRecipes = async (token) => {
  try {
    const response = await API.get(RECIPE_ENDPOINTS.LIST, authConfig(token));
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to fetch recipes');
  }
};

/**
 * POST — Create a new recipe for a menu item.
 * Payload: { menu_item_id: number, ingredients: Array<{ inventory_id: number, qty_required: string }> }
 * Response: { success, message, data: { recipe, ingredients } }
 */
export const createRecipe = async (payload, token) => {
  try {
    const response = await API.post(
      RECIPE_ENDPOINTS.CREATE,
      payload,
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to create recipe');
  }
};

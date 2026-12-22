import API from './api';

export const PAYMENT_METHODS = ['CASH', 'UPI', 'CARD'];

export const BILL_ENDPOINTS = {
  LIST: 'api/bills',
  CREATE: 'api/bills/create',
  DETAILS: (id) => `api/bills/${id}`,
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
 * GET — Fetch all bills.
 * Expected response: { success, message, count, data: Array<Bill> } (or { bills: Array<Bill> })
 */
export const getAllBills = async (token) => {
  try {
    const response = await API.get(BILL_ENDPOINTS.LIST, authConfig(token));
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to fetch bills');
  }
};

/**
 * POST — Create a new bill and deduct recipe inventory atomically.
 * Payload: { items: Array<{ menu_item_id: number, quantity: number }>, payment_method: 'CASH' | 'UPI' | 'CARD' }
 * Response: { success, message, data: { bill_id, total_amount, payment_method, payment_status, items } }
 */
export const createBill = async (payload, token) => {
  try {
    const response = await API.post(
      BILL_ENDPOINTS.CREATE,
      payload,
      authConfig(token)
    );
    return response.data;
  } catch (error) {
    handleApiError(error, 'Failed to create bill');
  }
};

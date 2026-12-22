import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllBills } from '../../services/billService';

export const BILL_FILTERS = ['ALL', 'PAID', 'PENDING'];

/**
 * Normalizes a bill's numeric total across common backend field names.
 */
export const getBillTotal = (bill) => {
  const raw =
    bill?.total_amount ?? bill?.totalAmount ?? bill?.total ?? bill?.amount ?? 0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
};

/**
 * Custom hook encapsulating state, filtering, and API logic for viewing all bills.
 */
export function useBills() {
  const { token } = useAuth();

  const [bills, setBills] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedBill, setSelectedBill] = useState(null);

  const fetchBills = useCallback(async () => {
    setListLoading(true);
    setListError(null);

    try {
      const response = await getAllBills(token);
      if (response?.success === false) {
        throw new Error(response?.message || 'Failed to fetch bills.');
      }

      const list = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.bills)
        ? response.bills
        : [];

      setBills(list);
    } catch (err) {
      setListError(err.message || 'Unable to load bills.');
    } finally {
      setListLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  const filteredBills = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return bills.filter((bill) => {
      if (activeFilter !== 'ALL') {
        const status = String(
          bill.payment_status ?? bill.status ?? ''
        ).toUpperCase();
        if (status !== activeFilter) return false;
      }

      if (!query) return true;

      const idMatch = String(bill.id ?? '').includes(query);
      const billNumberMatch = String(bill.bill_number ?? '')
        .toLowerCase()
        .includes(query);
      const paymentMatch = String(
        bill.payment_mode ?? bill.payment_method ?? ''
      )
        .toLowerCase()
        .includes(query);
      const cashierMatch = String(
        bill.cashier?.name ??
          bill.user?.name ??
          bill.customer_name ??
          (bill.cashier_id != null ? `cashier ${bill.cashier_id}` : '')
      )
        .toLowerCase()
        .includes(query);

      return idMatch || billNumberMatch || paymentMatch || cashierMatch;
    });
  }, [bills, searchQuery, activeFilter]);

  const totalSales = useMemo(
    () => bills.reduce((sum, bill) => sum + getBillTotal(bill), 0),
    [bills]
  );

  const openBillModal = useCallback((bill) => {
    setSelectedBill(bill);
  }, []);

  const closeBillModal = useCallback(() => {
    setSelectedBill(null);
  }, []);

  return {
    bills: filteredBills,
    totalCount: bills.length,
    totalSales,
    listLoading,
    listError,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    fetchBills,
    selectedBill,
    openBillModal,
    closeBillModal,
  };
}

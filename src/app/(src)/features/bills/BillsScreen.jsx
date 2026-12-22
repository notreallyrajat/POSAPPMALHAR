import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  Modal,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBills, BILL_FILTERS, getBillTotal } from './useBills';

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDateTime = (value) => {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function BillsScreen() {
  const router = useRouter();
  const {
    bills,
    totalCount,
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
  } = useBills();

  const renderBill = ({ item }) => {
    const total = getBillTotal(item);
    const status = String(
      item.payment_status ?? item.status ?? 'PAID'
    ).toUpperCase();
    const isPending = status === 'PENDING';
    const paymentMode = item.payment_mode ?? item.payment_method ?? null;
    const itemList = Array.isArray(item.billItems)
      ? item.billItems
      : Array.isArray(item.items)
      ? item.items
      : [];

    return (
      <Pressable
        style={({ pressed }) => [
          styles.billCard,
          pressed && styles.billCardPressed,
        ]}
        onPress={() => openBillModal(item)}
      >
        <View style={styles.billTopRow}>
          <View>
            <Text style={styles.billTitle}>
              Bill #{item.bill_number ?? item.id}
            </Text>
            <Text style={styles.billDate}>
              {formatDateTime(item.created_at ?? item.createdAt)}
            </Text>
          </View>

          <Text style={styles.billAmount}>{formatCurrency(total)}</Text>
        </View>

        <View style={styles.billMetaRow}>
          <View style={styles.badgesRow}>
            <View
              style={[
                styles.statusBadge,
                isPending ? styles.statusBadgePending : styles.statusBadgePaid,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  isPending
                    ? styles.statusTextPending
                    : styles.statusTextPaid,
                ]}
              >
                {status}
              </Text>
            </View>

            {paymentMode ? (
              <View style={styles.paymentBadge}>
                <Text style={styles.paymentBadgeText}>
                  {String(paymentMode).toUpperCase()}
                </Text>
              </View>
            ) : null}

            {itemList.length > 0 ? (
              <View style={styles.paymentBadge}>
                <Text style={styles.paymentBadgeText}>
                  {itemList.length} {itemList.length === 1 ? 'item' : 'items'}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.tapHint}>View details →</Text>
        </View>
      </Pressable>
    );
  };

  const selectedItems = Array.isArray(selectedBill?.billItems)
    ? selectedBill.billItems
    : Array.isArray(selectedBill?.items)
    ? selectedBill.items
    : [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <Pressable
            style={styles.newButton}
            onPress={() => router.push('/create-bill')}
          >
            <Text style={styles.newButtonText}>+ New Bill</Text>
          </Pressable>
        </View>

        <Text style={styles.heading}>Bills</Text>
        <View style={styles.subHeaderRow}>
          <Text style={styles.subheading}>
            ALL BILLS ({totalCount}) • TAP BILL FOR DETAILS
          </Text>
          <Pressable
            onPress={fetchBills}
            disabled={listLoading}
            style={styles.refreshButton}
          >
            <Text style={styles.refreshButtonText}>
              {listLoading ? 'Refreshing...' : 'Refresh'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Bills</Text>
            <Text style={styles.statValue}>{totalCount}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Sales</Text>
            <Text style={styles.statValue}>{formatCurrency(totalSales)}</Text>
          </View>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Search by bill #, payment mode, or staff..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          clearButtonMode="while-editing"
        />

        <View style={styles.filterRow}>
          {BILL_FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setActiveFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {listError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{listError}</Text>
        </View>
      ) : null}

      {listLoading && bills.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator color="#2563EB" size="large" />
          <Text style={styles.emptyText}>Loading bills...</Text>
        </View>
      ) : (
        <FlatList
          data={bills}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderBill}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={listLoading} onRefresh={fetchBills} />
          }
          ListEmptyComponent={
            !listError ? (
              <View style={styles.centerState}>
                <Text style={styles.emptyText}>
                  {searchQuery.trim() || activeFilter !== 'ALL'
                    ? 'No bills match your filter.'
                    : 'No bills found.'}
                </Text>
              </View>
            ) : null
          }
        />
      )}

      {/* Bill Details Modal */}
      <Modal
        visible={Boolean(selectedBill)}
        transparent
        animationType="slide"
        onRequestClose={closeBillModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  Bill #{selectedBill?.bill_number ?? selectedBill?.id}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {formatDateTime(
                    selectedBill?.created_at ?? selectedBill?.createdAt
                  )}
                </Text>
              </View>
              <Pressable onPress={closeBillModal}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView>
              <View style={styles.detailSummaryCard}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status</Text>
                  <Text style={styles.detailValue}>
                    {String(
                      selectedBill?.payment_status ??
                        selectedBill?.status ??
                        'PAID'
                    ).toUpperCase()}
                  </Text>
                </View>

                {selectedBill?.payment_mode || selectedBill?.payment_method ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Payment Mode</Text>
                    <Text style={styles.detailValue}>
                      {String(
                        selectedBill.payment_mode ?? selectedBill.payment_method
                      ).toUpperCase()}
                    </Text>
                  </View>
                ) : null}

                {selectedBill?.cashier?.name ||
                selectedBill?.user?.name ||
                selectedBill?.cashier_id != null ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Cashier</Text>
                    <Text style={styles.detailValue}>
                      {selectedBill.cashier?.name ??
                        selectedBill.user?.name ??
                        `Cashier #${selectedBill.cashier_id}`}
                    </Text>
                  </View>
                ) : null}

                <View style={[styles.detailRow, styles.detailTotalRow]}>
                  <Text style={styles.detailTotalLabel}>Total Amount</Text>
                  <Text style={styles.detailTotalValue}>
                    {formatCurrency(getBillTotal(selectedBill))}
                  </Text>
                </View>
              </View>

              {selectedItems.length > 0 ? (
                <View style={styles.itemsSection}>
                  <Text style={styles.sectionLabel}>LINE ITEMS</Text>
                  {selectedItems.map((line, idx) => {
                    const itemName =
                      line.menu_item_name ??
                      line.menuItem?.name ??
                      line.name ??
                      `Item #${line.menu_item_id ?? idx + 1}`;
                    const qty = line.quantity ?? line.qty ?? 1;
                    const lineTotal =
                      line.line_total ??
                      line.subtotal ??
                      line.total ??
                      Number(line.price ?? line.unit_price ?? 0) * Number(qty);

                    return (
                      <View
                        key={line.id ?? idx}
                        style={[
                          styles.lineItemRow,
                          idx !== selectedItems.length - 1 &&
                            styles.lineItemDivider,
                        ]}
                      >
                        <View style={styles.lineItemLeft}>
                          <Text style={styles.lineItemName}>{itemName}</Text>
                          <Text style={styles.lineItemMeta}>Qty: {qty}</Text>
                        </View>
                        <Text style={styles.lineItemPrice}>
                          {formatCurrency(lineTotal)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  newButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  newButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },
  subHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  subheading: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 0.8,
  },
  refreshButton: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  refreshButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    padding: 12,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  searchInput: {
    marginTop: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  filterChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 24,
    paddingTop: 16,
    gap: 12,
  },
  billCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  billCardPressed: {
    backgroundColor: '#F9FAFB',
  },
  billTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  billTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  billDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
  },
  billAmount: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2563EB',
  },
  billMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgePaid: {
    backgroundColor: '#ECFDF5',
  },
  statusBadgePending: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusTextPaid: {
    color: '#065F46',
  },
  statusTextPending: {
    color: '#92400E',
  },
  paymentBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  paymentBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  tapHint: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 24,
    marginTop: 14,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '500',
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  closeText: {
    fontSize: 18,
    color: '#6B7280',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  detailSummaryCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  detailTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginTop: 4,
    paddingTop: 12,
  },
  detailTotalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  detailTotalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563EB',
  },
  itemsSection: {
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  lineItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  lineItemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lineItemLeft: {
    flex: 1,
    marginRight: 10,
  },
  lineItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  lineItemMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  lineItemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
});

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
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PAYMENT_METHODS } from '../../services/billService';
import { useCreateBill } from './useCreateBill';

const UPI_QR_IMAGE = require('../../../../../assets/QR.png');

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function CreateBillScreen() {
  const router = useRouter();
  const {
    menuItems,
    totalMenuCount,
    recipeMenuItemIds,
    menuNameById,
    menuLoading,
    menuError,
    searchQuery,
    setSearchQuery,
    fetchCatalog,
    cart,
    cartItems,
    totalItemCount,
    estimatedTotal,
    addToCart,
    decrementFromCart,
    clearCart,
    paymentMethod,
    setPaymentMethod,
    checkoutModalVisible,
    openCheckoutModal,
    closeCheckoutModal,
    submitLoading,
    submitError,
    submitBill,
    receipt,
    closeReceipt,
  } = useCreateBill();

  const renderMenuItem = ({ item }) => {
    const cartEntry = cart[item.id];
    const qty = cartEntry?.quantity || 0;
    const hasRecipe =
      recipeMenuItemIds.size === 0 || recipeMenuItemIds.has(item.id);

    return (
      <View style={styles.menuCard}>
        <View style={styles.menuLeft}>
          <View style={styles.menuTitleRow}>
            <Text style={styles.menuName}>{item.name}</Text>
            {!hasRecipe ? (
              <View style={styles.warnBadge}>
                <Text style={styles.warnBadgeText}>NO RECIPE</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.menuPrice}>
            {formatCurrency(item.selling_price)}
          </Text>
        </View>

        {qty > 0 ? (
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepperButton}
              onPress={() => decrementFromCart(item.id)}
            >
              <Text style={styles.stepperButtonText}>−</Text>
            </Pressable>
            <Text style={styles.stepperQty}>{qty}</Text>
            <Pressable
              style={styles.stepperButton}
              onPress={() => addToCart(item)}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={styles.addButton}
            onPress={() => addToCart(item)}
          >
            <Text style={styles.addButtonText}>+ Add</Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <View style={styles.headerActions}>
            {cartItems.length > 0 ? (
              <Pressable style={styles.clearButton} onPress={clearCart}>
                <Text style={styles.clearButtonText}>Clear</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={styles.refreshButton}
              onPress={fetchCatalog}
              disabled={menuLoading}
            >
              <Text style={styles.refreshButtonText}>
                {menuLoading ? 'Loading...' : 'Refresh'}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.heading}>Create Bill</Text>
        <Text style={styles.subheading}>
          MENU ITEMS ({totalMenuCount}) • SELECT ITEMS TO BILL
        </Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search menu items by name or ID..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          clearButtonMode="while-editing"
        />
      </View>

      {menuError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{menuError}</Text>
        </View>
      ) : null}

      {menuLoading && menuItems.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator color="#2563EB" size="large" />
          <Text style={styles.emptyText}>Loading menu items...</Text>
        </View>
      ) : (
        <FlatList
          data={menuItems}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMenuItem}
          contentContainerStyle={[
            styles.listContent,
            totalItemCount > 0 && styles.listContentWithFooter,
          ]}
          refreshControl={
            <RefreshControl refreshing={menuLoading} onRefresh={fetchCatalog} />
          }
          ListEmptyComponent={
            !menuError ? (
              <View style={styles.centerState}>
                <Text style={styles.emptyText}>
                  {searchQuery.trim()
                    ? 'No menu items match your search.'
                    : 'No menu items available.'}
                </Text>
              </View>
            ) : null
          }
        />
      )}

      {/* Sticky Bottom Checkout Bar */}
      {totalItemCount > 0 ? (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomBarMeta}>
              {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} •{' '}
              {paymentMethod}
            </Text>
            <Text style={styles.bottomBarTotal}>
              {formatCurrency(estimatedTotal)}
            </Text>
          </View>

          <Pressable
            style={styles.reviewButton}
            onPress={openCheckoutModal}
          >
            <Text style={styles.reviewButtonText}>Review & Pay →</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Checkout & Payment Modal */}
      <Modal
        visible={checkoutModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeCheckoutModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Review & Confirm Bill</Text>
                <Text style={styles.modalSubtitle}>
                  {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
                </Text>
              </View>
              <Pressable onPress={closeCheckoutModal} disabled={submitLoading}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              {submitError ? (
                <View style={styles.modalErrorBox}>
                  <Text style={styles.errorText}>{submitError}</Text>
                </View>
              ) : null}

              <Text style={styles.sectionLabel}>ORDER ITEMS</Text>
              <View style={styles.cartCard}>
                {cartItems.map((item, idx) => (
                  <View
                    key={item.menu_item_id}
                    style={[
                      styles.cartRow,
                      idx !== cartItems.length - 1 && styles.cartRowDivider,
                    ]}
                  >
                    <View style={styles.cartItemInfo}>
                      <Text style={styles.cartItemName}>{item.name}</Text>
                      <Text style={styles.cartItemMeta}>
                        {formatCurrency(item.selling_price)} each
                      </Text>
                    </View>

                    <View style={styles.cartRight}>
                      <View style={styles.stepperSmall}>
                        <Pressable
                          style={styles.stepperSmallBtn}
                          onPress={() => decrementFromCart(item.menu_item_id)}
                          disabled={submitLoading}
                        >
                          <Text style={styles.stepperSmallBtnText}>−</Text>
                        </Pressable>
                        <Text style={styles.stepperSmallQty}>
                          {item.quantity}
                        </Text>
                        <Pressable
                          style={styles.stepperSmallBtn}
                          onPress={() =>
                            addToCart({
                              id: item.menu_item_id,
                              name: item.name,
                              selling_price: item.selling_price,
                            })
                          }
                          disabled={submitLoading}
                        >
                          <Text style={styles.stepperSmallBtnText}>+</Text>
                        </Pressable>
                      </View>
                      <Text style={styles.cartLineTotal}>
                        {formatCurrency(
                          Number(item.selling_price || 0) * item.quantity
                        )}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              <Text style={styles.sectionLabel}>PAYMENT METHOD</Text>
              <View style={styles.paymentRow}>
                {PAYMENT_METHODS.map((method) => {
                  const active = paymentMethod === method;
                  return (
                    <Pressable
                      key={method}
                      style={[
                        styles.paymentChip,
                        active && styles.paymentChipActive,
                      ]}
                      onPress={() => setPaymentMethod(method)}
                      disabled={submitLoading}
                    >
                      <Text
                        style={[
                          styles.paymentChipText,
                          active && styles.paymentChipTextActive,
                        ]}
                      >
                        {method}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {paymentMethod === 'UPI' ? (
                <View style={styles.qrCard}>
                  <Text style={styles.qrTitle}>Scan to Pay via UPI</Text>
                  <Text style={styles.qrAmount}>
                    {formatCurrency(estimatedTotal)}
                  </Text>
                  <Image
                    source={UPI_QR_IMAGE}
                    style={styles.qrImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.qrHint}>
                    Show this QR to the customer to receive payment
                  </Text>
                </View>
              ) : null}

              <View style={styles.totalSummaryRow}>
                <Text style={styles.totalSummaryLabel}>Total Payable</Text>
                <Text style={styles.totalSummaryValue}>
                  {formatCurrency(estimatedTotal)}
                </Text>
              </View>
            </ScrollView>

            <Pressable
              style={[
                styles.confirmButton,
                submitLoading && styles.confirmButtonDisabled,
              ]}
              onPress={submitBill}
              disabled={submitLoading || cartItems.length === 0}
            >
              {submitLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmButtonText}>
                  Confirm & Create Bill
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Receipt Success Modal */}
      <Modal
        visible={Boolean(receipt)}
        transparent
        animationType="fade"
        onRequestClose={closeReceipt}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.receiptHeader}>
              <View style={styles.paidBadge}>
                <Text style={styles.paidBadgeText}>
                  {receipt?.payment_status || 'PAID'}
                </Text>
              </View>
              <Text style={styles.modalTitle}>
                Bill #{receipt?.bill_id} Created
              </Text>
              <Text style={styles.modalSubtitle}>
                Paid via {receipt?.payment_method}
              </Text>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.cartCard}>
                {(receipt?.items || []).map((line, idx, arr) => (
                  <View
                    key={`${line.menu_item_id}-${idx}`}
                    style={[
                      styles.cartRow,
                      idx !== arr.length - 1 && styles.cartRowDivider,
                    ]}
                  >
                    <View style={styles.cartItemInfo}>
                      <Text style={styles.cartItemName}>
                        {menuNameById[line.menu_item_id] ||
                          `Item #${line.menu_item_id}`}
                      </Text>
                      <Text style={styles.cartItemMeta}>
                        {line.quantity} × {formatCurrency(line.unit_price)}
                      </Text>
                    </View>
                    <Text style={styles.cartLineTotal}>
                      {formatCurrency(line.line_total)}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.totalSummaryRow}>
                <Text style={styles.totalSummaryLabel}>Total Paid</Text>
                <Text style={styles.totalSummaryValue}>
                  {formatCurrency(receipt?.total_amount)}
                </Text>
              </View>
            </ScrollView>

            <View style={styles.receiptActions}>
              <Pressable
                style={styles.secondaryActionBtn}
                onPress={closeReceipt}
              >
                <Text style={styles.secondaryActionText}>New Bill</Text>
              </Pressable>
              <Pressable
                style={styles.primaryActionBtn}
                onPress={() => {
                  closeReceipt();
                  router.push('/bills');
                }}
              >
                <Text style={styles.primaryActionText}>View All Bills</Text>
              </Pressable>
            </View>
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
    marginBottom: 14,
  },
  backButton: {
    paddingVertical: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2563EB',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  clearButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#EEF2FF',
  },
  refreshButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4338CA',
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },
  subheading: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginTop: 4,
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  errorBox: {
    marginHorizontal: 24,
    marginTop: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    fontSize: 13,
    color: '#DC2626',
  },
  listContent: {
    padding: 24,
    paddingBottom: 32,
  },
  listContentWithFooter: {
    paddingBottom: 110,
  },
  menuCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  menuLeft: {
    flex: 1,
  },
  menuTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  menuName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  warnBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  warnBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  menuPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stepperButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  stepperButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563EB',
  },
  stepperQty: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#111827',
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomBarMeta: {
    fontSize: 12,
    color: '#D1D5DB',
    fontWeight: '500',
  },
  bottomBarTotal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  reviewButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  reviewButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  closeText: {
    fontSize: 20,
    color: '#6B7280',
    padding: 4,
  },
  modalBody: {
    marginBottom: 16,
  },
  modalErrorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  cartCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  cartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  cartRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  cartItemMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  cartRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  stepperSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stepperSmallBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  stepperSmallBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
  },
  stepperSmallQty: {
    minWidth: 20,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  cartLineTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  paymentChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  paymentChipActive: {
    backgroundColor: '#111827',
  },
  paymentChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  paymentChipTextActive: {
    color: '#FFFFFF',
  },
  qrCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  qrTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  qrAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2563EB',
    marginTop: 4,
    marginBottom: 12,
  },
  qrImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  qrHint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 10,
    textAlign: 'center',
  },
  totalSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalSummaryLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  totalSummaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  confirmButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  paidBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  paidBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  receiptActions: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryActionBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  primaryActionBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    alignItems: 'center',
  },
  primaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 12,
  },
});

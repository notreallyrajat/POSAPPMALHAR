import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  INVENTORY_UNITS,
  INVENTORY_TYPES,
} from '../../services/inventoryService';
import { useInventory } from './useInventory';

export default function InventoryScreen() {
  const router = useRouter();
  const {
    items,
    listLoading,
    listError,
    fetchInventoryItems,
    bannerMessage,
    clearBanner,
    selectedItem,
    openItemModal,
    closeItemModal,
    confirmDelete,
    setConfirmDelete,
    addQtyHook,
    deleteHook,
    createModalVisible,
    openCreateModal,
    closeCreateModal,
    createHook,
  } = useInventory();

  const itemModalBusy = addQtyHook.loading || deleteHook.loading;

  const renderItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [
        styles.itemCard,
        pressed && styles.itemCardPressed,
      ]}
      onPress={() => openItemModal(item)}
    >
      <View style={styles.itemTopRow}>
        <Text style={styles.itemName}>{item.item_name}</Text>
        <Text style={styles.itemId}>ID #{item.id}</Text>
      </View>

      <View style={styles.itemMetaRow}>
        <Text style={styles.itemQty}>
          {item.qty} {item.unit}
        </Text>
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>
            {String(item.type || '').replace('_', ' ')}
          </Text>
        </View>
      </View>

      <Text style={styles.tapHint}>Tap to add quantity or delete</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
          <Pressable style={styles.newButton} onPress={openCreateModal}>
            <Text style={styles.newButtonText}>+ New Item</Text>
          </Pressable>
        </View>

        <Text style={styles.heading}>Inventory</Text>
        <View style={styles.subHeaderRow}>
          <Text style={styles.subheading}>
            ALL ITEMS ({items.length}) • TAP ITEM TO MANAGE
          </Text>
          <Pressable
            onPress={fetchInventoryItems}
            disabled={listLoading}
            style={styles.refreshButton}
          >
            <Text style={styles.refreshButtonText}>
              {listLoading ? 'Refreshing...' : 'Refresh'}
            </Text>
          </Pressable>
        </View>
      </View>

      {bannerMessage ? (
        <Pressable style={styles.bannerBox} onPress={clearBanner}>
          <Text style={styles.bannerText}>{bannerMessage}</Text>
        </Pressable>
      ) : null}

      {listError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{listError}</Text>
        </View>
      ) : null}

      {listLoading && items.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator color="#2563EB" size="large" />
          <Text style={styles.emptyText}>Loading inventory...</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={listLoading}
              onRefresh={fetchInventoryItems}
            />
          }
          ListEmptyComponent={
            !listError ? (
              <View style={styles.centerState}>
                <Text style={styles.emptyText}>No inventory items found.</Text>
              </View>
            ) : null
          }
        />
      )}

      {/* Item Actions Modal (Add Quantity & Delete) */}
      <Modal
        visible={Boolean(selectedItem)}
        transparent
        animationType="slide"
        onRequestClose={closeItemModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <Text style={styles.modalTitle}>
                  {selectedItem?.item_name}
                </Text>
                <Text style={styles.modalSubtitle}>
                  ID #{selectedItem?.id} • Current: {selectedItem?.qty}{' '}
                  {selectedItem?.unit}
                </Text>
              </View>
              <Pressable
                onPress={closeItemModal}
                disabled={itemModalBusy}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Add Quantity ({selectedItem?.unit})</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 5.500 (max 3 decimals)"
                placeholderTextColor="#9CA3AF"
                value={addQtyHook.addQty}
                onChangeText={(text) => {
                  addQtyHook.setAddQty(text);
                  if (addQtyHook.error) addQtyHook.clearError();
                }}
                editable={!itemModalBusy}
                keyboardType="decimal-pad"
              />

              {addQtyHook.error ? (
                <View style={styles.modalErrorBox}>
                  <Text style={styles.errorText}>{addQtyHook.error}</Text>
                </View>
              ) : null}

              <Pressable
                style={[
                  styles.primaryButton,
                  itemModalBusy && styles.buttonDisabled,
                ]}
                onPress={() =>
                  selectedItem && addQtyHook.submitAddQuantity(selectedItem.id)
                }
                disabled={itemModalBusy}
              >
                {addQtyHook.loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Add Quantity</Text>
                )}
              </Pressable>
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
              {deleteHook.error ? (
                <View style={styles.modalErrorBox}>
                  <Text style={styles.errorText}>{deleteHook.error}</Text>
                </View>
              ) : null}

              {!confirmDelete ? (
                <Pressable
                  style={[
                    styles.dangerButton,
                    itemModalBusy && styles.buttonDisabled,
                  ]}
                  onPress={() => {
                    deleteHook.clearError();
                    setConfirmDelete(true);
                  }}
                  disabled={itemModalBusy}
                >
                  <Text style={styles.buttonText}>Delete Inventory Item</Text>
                </Pressable>
              ) : (
                <View style={styles.confirmBox}>
                  <Text style={styles.confirmText}>
                    Delete "{selectedItem?.item_name}" permanently?
                  </Text>
                  <View style={styles.confirmActions}>
                    <Pressable
                      style={styles.cancelConfirmButton}
                      onPress={() => setConfirmDelete(false)}
                      disabled={itemModalBusy}
                    >
                      <Text style={styles.cancelConfirmText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.confirmDeleteButton,
                        itemModalBusy && styles.buttonDisabled,
                      ]}
                      onPress={() =>
                        selectedItem && deleteHook.submitDelete(selectedItem.id)
                      }
                      disabled={itemModalBusy}
                    >
                      {deleteHook.loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.buttonText}>Confirm Delete</Text>
                      )}
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Create New Item Modal */}
      <Modal
        visible={createModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeCreateModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Inventory Item</Text>
              <Pressable
                onPress={closeCreateModal}
                disabled={createHook.loading}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Item Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Basmati Rice"
                placeholderTextColor="#9CA3AF"
                value={createHook.itemName}
                onChangeText={(text) => {
                  createHook.setItemName(text);
                  if (createHook.error) createHook.clearError();
                }}
                editable={!createHook.loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Initial Quantity</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 25"
                placeholderTextColor="#9CA3AF"
                value={createHook.qty}
                onChangeText={(text) => {
                  createHook.setQty(text);
                  if (createHook.error) createHook.clearError();
                }}
                editable={!createHook.loading}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Unit</Text>
              <View style={styles.chipGroup}>
                {INVENTORY_UNITS.map((u) => {
                  const selected = createHook.unit === u;
                  return (
                    <Pressable
                      key={u}
                      style={[styles.chip, selected && styles.chipSelected]}
                      onPress={() => {
                        createHook.setUnit(u);
                        if (createHook.error) createHook.clearError();
                      }}
                      disabled={createHook.loading}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {u}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Type</Text>
              <View style={styles.chipGroup}>
                {INVENTORY_TYPES.map((t) => {
                  const selected = createHook.type === t;
                  return (
                    <Pressable
                      key={t}
                      style={[styles.chip, selected && styles.chipSelected]}
                      onPress={() => {
                        createHook.setType(t);
                        if (createHook.error) createHook.clearError();
                      }}
                      disabled={createHook.loading}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {t.replace('_', ' ')}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {createHook.error ? (
              <View style={styles.modalErrorBox}>
                <Text style={styles.errorText}>{createHook.error}</Text>
              </View>
            ) : null}

            <Pressable
              style={[
                styles.primaryButton,
                createHook.loading && styles.buttonDisabled,
              ]}
              onPress={createHook.submitCreate}
              disabled={createHook.loading}
            >
              {createHook.loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Create Inventory Item</Text>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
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
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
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
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
  },
  newButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  newButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
  },
  refreshButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
  },
  bannerBox: {
    marginHorizontal: 24,
    marginTop: 14,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 8,
    padding: 12,
  },
  bannerText: {
    color: '#065F46',
    fontSize: 13,
    fontWeight: '600',
  },
  errorBox: {
    marginHorizontal: 24,
    marginTop: 14,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 12,
  },
  modalErrorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    marginBottom: 4,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '500',
  },
  listContent: {
    padding: 24,
    gap: 12,
  },
  centerState: {
    flex: 1,
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
  itemCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#F9FAFB',
    gap: 8,
  },
  itemCardPressed: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  itemId: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  itemMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemQty: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#E5E7EB',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  tapHint: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '500',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 22,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  modalTitleWrap: {
    flex: 1,
    paddingRight: 12,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: '600',
  },
  section: {
    gap: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  chipTextSelected: {
    color: '#2563EB',
  },
  primaryButton: {
    height: 48,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  dangerButton: {
    height: 48,
    backgroundColor: '#DC2626',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  confirmBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 14,
    gap: 12,
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#991B1B',
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelConfirmButton: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelConfirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  confirmDeleteButton: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

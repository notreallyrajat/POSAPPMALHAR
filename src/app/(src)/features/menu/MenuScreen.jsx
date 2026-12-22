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
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMenu } from './useMenu';

export default function MenuScreen() {
  const router = useRouter();
  const {
    items,
    totalCount,
    listLoading,
    listError,
    searchQuery,
    setSearchQuery,
    fetchMenuItems,
    bannerMessage,
    clearBanner,
    createModalVisible,
    openCreateModal,
    closeCreateModal,
    name,
    setName,
    sellingPrice,
    setSellingPrice,
    createLoading,
    createError,
    clearCreateError,
    submitMenuItem,
    selectedItem,
    openItemModal,
    closeItemModal,
    confirmDelete,
    setConfirmDelete,
    deleteLoading,
    deleteError,
    removeMenuItem,
  } = useMenu();

  const renderItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [
        styles.itemCard,
        pressed && styles.itemCardPressed,
      ]}
      onPress={() => openItemModal(item)}
    >
      <View style={styles.itemTopRow}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemId}>ID #{item.id}</Text>
      </View>

      <View style={styles.itemMetaRow}>
        <Text style={styles.itemPrice}>₹{item.selling_price}</Text>
        <View style={styles.priceBadge}>
          <Text style={styles.priceBadgeText}>SELLING PRICE</Text>
        </View>
      </View>

      <Text style={styles.tapHint}>Tap to manage or delete</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.secondaryHeaderButton}
              onPress={() => router.push('/recipes')}
            >
              <Text style={styles.secondaryHeaderButtonText}>Recipes</Text>
            </Pressable>
            <Pressable style={styles.newButton} onPress={openCreateModal}>
              <Text style={styles.newButtonText}>+ New Item</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.heading}>Menu</Text>
        <View style={styles.subHeaderRow}>
          <Text style={styles.subheading}>
            ALL ITEMS ({totalCount}) • TAP ITEM TO MANAGE
          </Text>
          <Pressable
            onPress={fetchMenuItems}
            disabled={listLoading}
            style={styles.refreshButton}
          >
            <Text style={styles.refreshButtonText}>
              {listLoading ? 'Refreshing...' : 'Refresh'}
            </Text>
          </Pressable>
        </View>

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
          <Text style={styles.emptyText}>Loading menu items...</Text>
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
              onRefresh={fetchMenuItems}
            />
          }
          ListEmptyComponent={
            !listError ? (
              <View style={styles.centerState}>
                <Text style={styles.emptyText}>
                  {searchQuery.trim()
                    ? 'No menu items match your search.'
                    : 'No menu items found.'}
                </Text>
              </View>
            ) : null
          }
        />
      )}

      {/* Item Actions Modal (Delete) */}
      <Modal
        visible={Boolean(selectedItem)}
        transparent
        animationType="slide"
        onRequestClose={closeItemModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>{selectedItem?.name}</Text>
                <Text style={styles.modalSubtitle}>
                  ID #{selectedItem?.id} • ₹{selectedItem?.selling_price}
                </Text>
              </View>
              <Pressable onPress={closeItemModal} disabled={deleteLoading}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            {deleteError ? (
              <View style={styles.errorBoxInline}>
                <Text style={styles.errorText}>{deleteError}</Text>
              </View>
            ) : null}

            <View style={styles.deleteSection}>
              <Text style={styles.sectionLabel}>DELETE MENU ITEM</Text>
              {!confirmDelete ? (
                <Pressable
                  style={styles.deleteOutlineButton}
                  onPress={() => setConfirmDelete(true)}
                  disabled={deleteLoading}
                >
                  <Text style={styles.deleteOutlineText}>Delete Item</Text>
                </Pressable>
              ) : (
                <View style={styles.confirmBox}>
                  <Text style={styles.confirmText}>
                    Permanently delete "{selectedItem?.name}"? Items linked to a
                    recipe or bill cannot be deleted.
                  </Text>
                  <View style={styles.confirmActions}>
                    <Pressable
                      style={styles.cancelConfirmButton}
                      onPress={() => setConfirmDelete(false)}
                      disabled={deleteLoading}
                    >
                      <Text style={styles.cancelConfirmText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.confirmDeleteButton,
                        deleteLoading && styles.buttonDisabled,
                      ]}
                      onPress={removeMenuItem}
                      disabled={deleteLoading}
                    >
                      {deleteLoading ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.confirmDeleteText}>
                          Confirm Delete
                        </Text>
                      )}
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Create Menu Item Modal */}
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
              <Text style={styles.modalTitle}>New Menu Item</Text>
              <Pressable onPress={closeCreateModal} disabled={createLoading}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Item Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Paneer Dosa"
                  placeholderTextColor="#9CA3AF"
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (createError) clearCreateError();
                  }}
                  editable={!createLoading}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Selling Price (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 120.00"
                  placeholderTextColor="#9CA3AF"
                  value={sellingPrice}
                  onChangeText={(text) => {
                    setSellingPrice(text);
                    if (createError) clearCreateError();
                  }}
                  editable={!createLoading}
                  keyboardType="decimal-pad"
                />
              </View>

              {createError ? (
                <View style={styles.errorBoxInline}>
                  <Text style={styles.errorText}>{createError}</Text>
                </View>
              ) : null}

              <Pressable
                style={[
                  styles.submitButton,
                  createLoading && styles.buttonDisabled,
                ]}
                onPress={submitMenuItem}
                disabled={createLoading}
              >
                {createLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Add Menu Item</Text>
                )}
              </Pressable>
            </ScrollView>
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
    borderBottomColor: '#F3F4F6',
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
  },
  secondaryHeaderButton: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  secondaryHeaderButtonText: {
    color: '#1D4ED8',
    fontSize: 13,
    fontWeight: '600',
  },
  newButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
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
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  refreshButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
  },
  searchInput: {
    marginTop: 14,
    height: 44,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  listContent: {
    padding: 24,
    paddingTop: 16,
    gap: 12,
  },
  itemCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  itemCardPressed: {
    backgroundColor: '#F9FAFB',
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    marginRight: 8,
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
  itemPrice: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2563EB',
  },
  priceBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priceBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  tapHint: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 8,
  },
  bannerBox: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 24,
    marginTop: 14,
  },
  bannerText: {
    color: '#065F46',
    fontSize: 13,
    fontWeight: '600',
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
  errorBoxInline: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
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
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  closeText: {
    fontSize: 18,
    color: '#6B7280',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  deleteSection: {
    paddingTop: 4,
  },
  deleteOutlineButton: {
    height: 46,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
  },
  deleteOutlineText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 12,
  },
  confirmText: {
    color: '#991B1B',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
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
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmDeleteButton: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDeleteText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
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
  submitButton: {
    height: 50,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});

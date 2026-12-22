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
import { useRecipes } from './useRecipes';

export default function RecipesScreen() {
  const router = useRouter();
  const {
    recipes,
    totalCount,
    listLoading,
    listError,
    searchQuery,
    setSearchQuery,
    fetchRecipes,
    bannerMessage,
    clearBanner,
    createModalVisible,
    openCreateModal,
    closeCreateModal,
    menuItems,
    inventoryItems,
    recipeMenuItemIds,
    optionsLoading,
    selectedMenuItemId,
    setSelectedMenuItemId,
    ingredients,
    addIngredientRow,
    removeIngredientRow,
    updateIngredientInventory,
    updateIngredientQty,
    createLoading,
    createError,
    submitRecipe,
  } = useRecipes();

  const renderRecipe = ({ item }) => {
    const recipeItems = Array.isArray(item.recipeItems) ? item.recipeItems : [];

    return (
      <View style={styles.recipeCard}>
        <View style={styles.recipeTopRow}>
          <View style={styles.recipeTitleBlock}>
            <Text style={styles.recipeName}>
              {item.menuItem?.name || `Menu Item #${item.menu_item_id}`}
            </Text>
            <Text style={styles.recipeMeta}>
              Recipe #{item.id} • {recipeItems.length}{' '}
              {recipeItems.length === 1 ? 'ingredient' : 'ingredients'}
            </Text>
          </View>

          {item.menuItem?.selling_price ? (
            <View style={styles.priceBadge}>
              <Text style={styles.priceBadgeText}>
                ₹{item.menuItem.selling_price}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.ingredientsContainer}>
          <Text style={styles.ingredientsHeading}>INGREDIENTS</Text>
          {recipeItems.length === 0 ? (
            <Text style={styles.noIngredientsText}>No ingredients listed.</Text>
          ) : (
            recipeItems.map((ri, idx) => {
              const inv = ri.inventory;
              const stockQty = Number(inv?.qty ?? 0);
              const reqQty = Number(ri.qty_required ?? 0);
              const lowStock = inv && stockQty < reqQty;

              return (
                <View
                  key={ri.id ?? `${item.id}-${idx}`}
                  style={[
                    styles.ingredientRow,
                    idx !== recipeItems.length - 1 && styles.ingredientDivider,
                  ]}
                >
                  <View style={styles.ingredientLeft}>
                    <Text style={styles.ingredientName}>
                      {inv?.item_name || `Inventory #${ri.inventory_id}`}
                    </Text>
                    {inv ? (
                      <Text
                        style={[
                          styles.stockText,
                          lowStock && styles.stockTextLow,
                        ]}
                      >
                        Stock: {inv.qty} {inv.unit}
                        {lowStock ? ' (Insufficient)' : ''}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.qtyPill}>
                    <Text style={styles.qtyPillText}>
                      {ri.qty_required} {inv?.unit || ''}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
          <Pressable style={styles.newButton} onPress={openCreateModal}>
            <Text style={styles.newButtonText}>+ New Recipe</Text>
          </Pressable>
        </View>

        <Text style={styles.heading}>Recipes</Text>
        <View style={styles.subHeaderRow}>
          <Text style={styles.subheading}>
            ALL RECIPES ({totalCount}) • DISH INGREDIENTS
          </Text>
          <Pressable
            onPress={fetchRecipes}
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
          placeholder="Search by dish name, ingredient, or ID..."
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

      {listLoading && recipes.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator color="#2563EB" size="large" />
          <Text style={styles.emptyText}>Loading recipes...</Text>
        </View>
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderRecipe}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={listLoading}
              onRefresh={fetchRecipes}
            />
          }
          ListEmptyComponent={
            !listError ? (
              <View style={styles.centerState}>
                <Text style={styles.emptyText}>
                  {searchQuery.trim()
                    ? 'No recipes match your search.'
                    : 'No recipes found.'}
                </Text>
              </View>
            ) : null
          }
        />
      )}

      {/* Create Recipe Modal */}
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
              <Text style={styles.modalTitle}>New Recipe</Text>
              <Pressable onPress={closeCreateModal} disabled={createLoading}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            {optionsLoading ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator color="#2563EB" size="large" />
                <Text style={styles.emptyText}>
                  Loading menu & inventory items...
                </Text>
              </View>
            ) : (
              <ScrollView keyboardShouldPersistTaps="handled">
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Select Menu Item</Text>
                  {menuItems.length === 0 ? (
                    <Text style={styles.helperText}>
                      No menu items available. Add a menu item first.
                    </Text>
                  ) : (
                    <View style={styles.chipRow}>
                      {menuItems.map((menu) => {
                        const alreadyHasRecipe = recipeMenuItemIds.has(menu.id);
                        const active = selectedMenuItemId === menu.id;

                        return (
                          <Pressable
                            key={menu.id}
                            style={[
                              styles.chip,
                              active && styles.chipActive,
                              alreadyHasRecipe && styles.chipDisabled,
                            ]}
                            onPress={() => {
                              if (!alreadyHasRecipe) {
                                setSelectedMenuItemId(menu.id);
                              }
                            }}
                            disabled={alreadyHasRecipe || createLoading}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                active && styles.chipTextActive,
                                alreadyHasRecipe && styles.chipTextDisabled,
                              ]}
                            >
                              {menu.name}
                              {alreadyHasRecipe ? ' (Added)' : ''}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </View>

                <View style={styles.ingredientsHeaderRow}>
                  <Text style={styles.label}>Ingredients</Text>
                  <Pressable
                    onPress={addIngredientRow}
                    disabled={createLoading}
                  >
                    <Text style={styles.addRowText}>+ Add Ingredient</Text>
                  </Pressable>
                </View>

                {ingredients.map((row, idx) => {
                  const selectedInv = inventoryItems.find(
                    (inv) => inv.id === row.inventory_id
                  );

                  return (
                    <View key={row.key} style={styles.ingredientBuilderCard}>
                      <View style={styles.builderTopRow}>
                        <Text style={styles.builderTitle}>
                          Ingredient #{idx + 1}
                        </Text>
                        {ingredients.length > 1 ? (
                          <Pressable
                            onPress={() => removeIngredientRow(row.key)}
                            disabled={createLoading}
                          >
                            <Text style={styles.removeRowText}>Remove</Text>
                          </Pressable>
                        ) : null}
                      </View>

                      <View style={styles.chipRow}>
                        {inventoryItems.map((inv) => {
                          const isSelected = row.inventory_id === inv.id;
                          return (
                            <Pressable
                              key={inv.id}
                              style={[
                                styles.chip,
                                isSelected && styles.chipActive,
                              ]}
                              onPress={() =>
                                updateIngredientInventory(row.key, inv.id)
                              }
                              disabled={createLoading}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  isSelected && styles.chipTextActive,
                                ]}
                              >
                                {inv.item_name} ({inv.unit})
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      <TextInput
                        style={styles.qtyInput}
                        placeholder={
                          selectedInv
                            ? `Quantity required (${selectedInv.unit})`
                            : 'Quantity required (e.g. 0.250)'
                        }
                        placeholderTextColor="#9CA3AF"
                        value={row.qty_required}
                        onChangeText={(text) =>
                          updateIngredientQty(row.key, text)
                        }
                        keyboardType="decimal-pad"
                        editable={!createLoading}
                      />
                    </View>
                  );
                })}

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
                  onPress={submitRecipe}
                  disabled={createLoading}
                >
                  {createLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>Create Recipe</Text>
                  )}
                </Pressable>
              </ScrollView>
            )}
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
    gap: 14,
  },
  recipeCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  recipeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recipeTitleBlock: {
    flex: 1,
    marginRight: 10,
  },
  recipeName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  recipeMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 4,
  },
  priceBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priceBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  ingredientsContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
  },
  ingredientsHeading: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  noIngredientsText: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  ingredientDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  ingredientLeft: {
    flex: 1,
    marginRight: 10,
  },
  ingredientName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  stockText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  stockTextLow: {
    color: '#B91C1C',
    fontWeight: '600',
  },
  qtyPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  qtyPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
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
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  closeText: {
    fontSize: 18,
    color: '#6B7280',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  modalLoading: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 10,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  helperText: {
    fontSize: 13,
    color: '#6B7280',
  },
  chipRow: {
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
  chipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  chipDisabled: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  chipTextDisabled: {
    color: '#9CA3AF',
  },
  ingredientsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addRowText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  ingredientBuilderCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#F9FAFB',
    gap: 10,
  },
  builderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  builderTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  removeRowText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  qtyInput: {
    height: 44,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  submitButton: {
    height: 50,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    marginBottom: 12,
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

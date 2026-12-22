import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  useDatabaseOverview,
  DATABASE_TABS,
} from './useDatabaseOverview';
import { getBillTotal } from '../bills/useBills';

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
    hour: '2-digit',
    minute: '2-digit',
  });
};

function SectionHeader({ title, count, route, error, onNavigate }) {
  return (
    <View style={styles.sectionHeaderWrap}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{count}</Text>
          </View>
        </View>
        <Pressable onPress={() => onNavigate(route)}>
          <Text style={styles.manageLink}>Manage →</Text>
        </Pressable>
      </View>
      {error ? (
        <View style={styles.inlineErrorBox}>
          <Text style={styles.inlineErrorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function DatabaseScreen() {
  const router = useRouter();
  const {
    loading,
    errors,
    lastUpdated,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    fetchAll,
    menuItems,
    recipes,
    inventoryItems,
    bills,
    counts,
    totalSales,
  } = useDatabaseOverview();

  const showMenu = activeTab === 'ALL' || activeTab === 'MENU';
  const showRecipes = activeTab === 'ALL' || activeTab === 'RECIPES';
  const showInventory = activeTab === 'ALL' || activeTab === 'INVENTORY';
  const showBills = activeTab === 'ALL' || activeTab === 'BILLS';

  const hasAnyData =
    menuItems.length > 0 ||
    recipes.length > 0 ||
    inventoryItems.length > 0 ||
    bills.length > 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <Pressable
            onPress={fetchAll}
            disabled={loading}
            style={styles.refreshButton}
          >
            <Text style={styles.refreshButtonText}>
              {loading ? 'Syncing...' : 'Refresh All'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.heading}>Database Overview</Text>
        <Text style={styles.subheading}>
          {counts.ALL} TOTAL RECORDS
          {lastUpdated
            ? ` • SYNCED ${lastUpdated.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              })}`
            : ''}
        </Text>

        {/* Summary KPI Strip */}
        <View style={styles.kpiGrid}>
          <Pressable
            style={styles.kpiCard}
            onPress={() => setActiveTab('MENU')}
          >
            <Text style={styles.kpiLabel}>Menu Items</Text>
            <Text style={styles.kpiValue}>{counts.MENU}</Text>
          </Pressable>
          <Pressable
            style={styles.kpiCard}
            onPress={() => setActiveTab('RECIPES')}
          >
            <Text style={styles.kpiLabel}>Recipes</Text>
            <Text style={styles.kpiValue}>{counts.RECIPES}</Text>
          </Pressable>
          <Pressable
            style={styles.kpiCard}
            onPress={() => setActiveTab('INVENTORY')}
          >
            <Text style={styles.kpiLabel}>Inventory</Text>
            <Text style={styles.kpiValue}>{counts.INVENTORY}</Text>
          </Pressable>
          <Pressable
            style={styles.kpiCard}
            onPress={() => setActiveTab('BILLS')}
          >
            <Text style={styles.kpiLabel}>Bills ({counts.BILLS})</Text>
            <Text style={styles.kpiValue}>{formatCurrency(totalSales)}</Text>
          </Pressable>
        </View>

        {/* Search */}
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu, recipes, inventory, or bills..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          clearButtonMode="while-editing"
        />

        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
        >
          {DATABASE_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable
                key={tab}
                style={[styles.tabChip, active && styles.tabChipActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text
                  style={[
                    styles.tabChipText,
                    active && styles.tabChipTextActive,
                  ]}
                >
                  {tab} ({counts[tab]})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Content */}
      {loading && !hasAnyData ? (
        <View style={styles.centerState}>
          <ActivityIndicator color="#2563EB" size="large" />
          <Text style={styles.emptyText}>Fetching all records from database...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={fetchAll} />
          }
        >
          {showMenu ? (
            <View style={styles.section}>
              <SectionHeader
                title="Menu Items"
                count={menuItems.length}
                route="/menu"
                error={errors.menu}
                onNavigate={(r) => router.push(r)}
              />
              {menuItems.length === 0 ? (
                <Text style={styles.emptySectionText}>
                  No menu items found.
                </Text>
              ) : (
                menuItems.map((item) => (
                  <View key={`menu-${item.id}`} style={styles.card}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.cardTitle}>{item.name}</Text>
                      <Text style={styles.cardId}>#{item.id}</Text>
                    </View>
                    <View style={styles.cardMetaRow}>
                      <Text style={styles.priceText}>
                        {formatCurrency(item.selling_price)}
                      </Text>
                      <View style={styles.neutralBadge}>
                        <Text style={styles.neutralBadgeText}>MENU ITEM</Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {showRecipes ? (
            <View style={styles.section}>
              <SectionHeader
                title="Recipes"
                count={recipes.length}
                route="/recipes"
                error={errors.recipes}
                onNavigate={(r) => router.push(r)}
              />
              {recipes.length === 0 ? (
                <Text style={styles.emptySectionText}>No recipes found.</Text>
              ) : (
                recipes.map((recipe) => {
                  const items = Array.isArray(recipe.recipeItems)
                    ? recipe.recipeItems
                    : [];
                  return (
                    <View key={`recipe-${recipe.id}`} style={styles.card}>
                      <View style={styles.cardTopRow}>
                        <Text style={styles.cardTitle}>
                          {recipe.menuItem?.name ||
                            `Menu Item #${recipe.menu_item_id}`}
                        </Text>
                        <Text style={styles.cardId}>Recipe #{recipe.id}</Text>
                      </View>
                      <View style={styles.chipWrap}>
                        {items.length === 0 ? (
                          <Text style={styles.mutedText}>No ingredients</Text>
                        ) : (
                          items.map((ri, idx) => (
                            <View
                              key={ri.id ?? idx}
                              style={styles.ingredientChip}
                            >
                              <Text style={styles.ingredientChipText}>
                                {ri.inventory?.item_name ||
                                  `Inv #${ri.inventory_id}`}
                                : {ri.qty_required}{' '}
                                {ri.inventory?.unit || ''}
                              </Text>
                            </View>
                          ))
                        )}
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          ) : null}

          {showInventory ? (
            <View style={styles.section}>
              <SectionHeader
                title="Inventory"
                count={inventoryItems.length}
                route="/inventory"
                error={errors.inventory}
                onNavigate={(r) => router.push(r)}
              />
              {inventoryItems.length === 0 ? (
                <Text style={styles.emptySectionText}>
                  No inventory items found.
                </Text>
              ) : (
                inventoryItems.map((item) => (
                  <View key={`inv-${item.id}`} style={styles.card}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.cardTitle}>{item.item_name}</Text>
                      <Text style={styles.cardId}>#{item.id}</Text>
                    </View>
                    <View style={styles.cardMetaRow}>
                      <Text style={styles.qtyText}>
                        {item.qty} {item.unit}
                      </Text>
                      <View style={styles.infoBadge}>
                        <Text style={styles.infoBadgeText}>
                          {String(item.type || '').replace('_', ' ')}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {showBills ? (
            <View style={styles.section}>
              <SectionHeader
                title="Bills"
                count={bills.length}
                route="/bills"
                error={errors.bills}
                onNavigate={(r) => router.push(r)}
              />
              {bills.length === 0 ? (
                <Text style={styles.emptySectionText}>No bills found.</Text>
              ) : (
                bills.map((bill) => {
                  const status = String(
                    bill.payment_status ?? bill.status ?? 'PAID'
                  ).toUpperCase();
                  const method = bill.payment_method ?? bill.payment_mode;
                  const lineItems = Array.isArray(bill.items)
                    ? bill.items
                    : Array.isArray(bill.billItems)
                      ? bill.billItems
                      : [];
                  return (
                    <View key={`bill-${bill.id}`} style={styles.card}>
                      <View style={styles.cardTopRow}>
                        <View>
                          <Text style={styles.cardTitle}>
                            Bill #{bill.bill_number ?? bill.id}
                          </Text>
                          <Text style={styles.mutedText}>
                            {formatDateTime(bill.created_at ?? bill.createdAt)}
                          </Text>
                        </View>
                        <Text style={styles.priceText}>
                          {formatCurrency(getBillTotal(bill))}
                        </Text>
                      </View>
                      <View style={styles.badgeRow}>
                        <View style={styles.paidBadge}>
                          <Text style={styles.paidBadgeText}>{status}</Text>
                        </View>
                        {method ? (
                          <View style={styles.neutralBadge}>
                            <Text style={styles.neutralBadgeText}>
                              {String(method).toUpperCase()}
                            </Text>
                          </View>
                        ) : null}
                        <View style={styles.neutralBadge}>
                          <Text style={styles.neutralBadgeText}>
                            {lineItems.length}{' '}
                            {lineItems.length === 1 ? 'item' : 'items'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          ) : null}
        </ScrollView>
      )}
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
  refreshButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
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
    marginBottom: 14,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 12,
  },
  kpiLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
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
    marginBottom: 12,
  },
  tabRow: {
    gap: 8,
  },
  tabChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
  },
  tabChipActive: {
    backgroundColor: '#111827',
  },
  tabChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  tabChipTextActive: {
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeaderWrap: {
    marginBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  countPill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4338CA',
  },
  manageLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  inlineErrorBox: {
    marginTop: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
  },
  inlineErrorText: {
    fontSize: 12,
    color: '#DC2626',
  },
  emptySectionText: {
    fontSize: 13,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  card: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    flexShrink: 1,
  },
  cardId: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  priceText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2563EB',
  },
  mutedText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  ingredientChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ingredientChipText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  neutralBadge: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  neutralBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  infoBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  infoBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4338CA',
  },
  paidBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  paidBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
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

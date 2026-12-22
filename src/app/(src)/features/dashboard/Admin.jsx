
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function AdminDashboard() {
  const router = useRouter();

  const stats = [
    { label: "Today's sales", value: '₹12,450' },
    { label: 'Total bills', value: '32' },
    { label: 'Low stock items', value: '4' },
    { label: 'Active staff', value: '6' },
  ];

  const actions = [
    { label: 'Create new bill', icon: '＋', route: '/create-bill' },
    { label: 'Database overview', icon: '⛁', route: '/database' },
    { label: 'Manage inventory', icon: '▤', route: '/inventory' },
    { label: 'Manage menu', icon: '☷', route: '/menu' },
    { label: 'Manage recipes', icon: '⚗', route: '/recipes' },
    { label: 'View all bills', icon: '▣', route: '/bills' },
    { label: 'Manage staff', icon: '♙' },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <View style={styles.header}>
        <Text style={styles.heading}>Admin Dashboard</Text>
        <Text style={styles.role}>ADMIN</Text>
      </View>

      <View style={styles.statsContainer}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Text style={styles.statLabel}>{stat.label}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeading}>Management</Text>

        {actions.map((action, index) => (
          <View key={action.label}>
            <Pressable
              style={styles.actionButton}
              onPress={() => {
                if (action.route) {
                  router.push(action.route);
                } else {
                  console.log(action.label);
                }
              }}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionText}>{action.label}</Text>
            </Pressable>

            {index !== actions.length - 1 && (
              <View style={styles.divider} />
            )}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeading}>Alerts</Text>

        <View style={styles.alertRow}>
          <Text style={styles.alertText}>
            4 inventory items are running low.
          </Text>
        </View>

        <View style={styles.alertRow}>
          <Text style={styles.alertText}>
            Check today's pending bills.
          </Text>
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  content: {
    padding: 24,
    paddingTop: 50,
  },

  header: {
    marginBottom: 28,
  },

  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },

  role: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 6,
    letterSpacing: 1,
  },

  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },

  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
  },

  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 10,
  },

  statValue: {
    fontSize: 21,
    fontWeight: '700',
    color: '#111827',
  },

  section: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },

  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },

  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },

  actionIcon: {
    fontSize: 22,
    color: '#2563EB',
  },

  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },

  alertRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  alertText: {
    fontSize: 14,
    color: '#4B5563',
  },
});


import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function OwnerDashboard() {
  const router = useRouter();

  const stats = [
    { label: "Today's revenue", value: '₹24,500' },
    { label: "Today's expenses", value: '₹8,200' },
    { label: "Today's profit", value: '₹16,300' },
    { label: 'Total bills', value: '48' },
  ];

  const recentActivity = [
    { title: 'Revenue recorded', detail: '₹4,500 from recent bills' },
    { title: 'Inventory updated', detail: 'Stock quantities updated' },
    { title: 'New staff added', detail: 'A cashier account was created' },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <View style={styles.header}>
        <Text style={styles.heading}>Owner Dashboard</Text>
        <Text style={styles.role}>OWNER</Text>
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
        <Text style={styles.sectionHeading}>Quick actions</Text>

        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/database')}
        >
          <Text style={styles.actionIcon}>⛁</Text>
          <Text style={styles.actionText}>Database overview</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/menu')}
        >
          <Text style={styles.actionIcon}>☷</Text>
          <Text style={styles.actionText}>Manage menu</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/recipes')}
        >
          <Text style={styles.actionIcon}>⚗</Text>
          <Text style={styles.actionText}>Manage recipes</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/bills')}
        >
          <Text style={styles.actionIcon}>▣</Text>
          <Text style={styles.actionText}>View all bills</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeading}>Business overview</Text>

        <View style={styles.overviewRow}>
          <Text style={styles.overviewLabel}>Revenue</Text>
          <Text style={styles.overviewValue}>₹24,500</Text>
        </View>

        <View style={styles.overviewRow}>
          <Text style={styles.overviewLabel}>Expenses</Text>
          <Text style={styles.overviewValue}>₹8,200</Text>
        </View>

        <View style={styles.overviewRow}>
          <Text style={styles.overviewLabel}>Net difference</Text>
          <Text style={styles.overviewValue}>₹16,300</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeading}>Recent activity</Text>

        {recentActivity.map((activity, index) => (
          <View key={index} style={styles.activityRow}>
            <Text style={styles.activityTitle}>
              {activity.title}
            </Text>

            <Text style={styles.activityDetail}>
              {activity.detail}
            </Text>
          </View>
        ))}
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

  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  overviewLabel: {
    fontSize: 14,
    color: '#4B5563',
  },

  overviewValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },

  activityRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },

  activityDetail: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 5,
  },
});

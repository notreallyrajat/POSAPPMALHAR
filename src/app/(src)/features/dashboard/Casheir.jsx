
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function CashierDashboard() {
  const router = useRouter();

  // Temporary sample data
  const todaySales = 12450;
  const billsGenerated = 32;

  const recentBills = [
    { id: '1024', amount: 450 },
    { id: '1023', amount: 320 },
    { id: '1022', amount: 680 },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>POS Dashboard</Text>
        <Text style={styles.role}>CASHIER</Text>
      </View>

      {/* Sales statistics */}
      <View style={styles.statsContainer}>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Today's sales</Text>
          <Text style={styles.statValue}>
            ₹{todaySales.toLocaleString('en-IN')}
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Bills generated</Text>
          <Text style={styles.statValue}>
            {billsGenerated}
          </Text>
        </View>

      </View>

      {/* Quick actions */}
      <View style={styles.section}>

        <Text style={styles.sectionHeading}>Quick actions</Text>

        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/create-bill')}
        >
          <Text style={styles.actionIcon}>＋</Text>
          <Text style={styles.actionText}>Create new bill</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/bills')}
        >
          <Text style={styles.actionIcon}>▤</Text>
          <Text style={styles.actionText}>View previous bills</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/menu')}
        >
          <Text style={styles.actionIcon}>☷</Text>
          <Text style={styles.actionText}>Manage menu</Text>
        </Pressable>

      </View>

      {/* Recent bills */}
      <View style={styles.section}>

        <Text style={styles.sectionHeading}>Recent bills</Text>

        {recentBills.map((bill) => (
          <View key={bill.id} style={styles.billRow}>

            <Text style={styles.billId}>
              Bill #{bill.id}
            </Text>

            <Text style={styles.billAmount}>
              ₹{bill.amount}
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
    gap: 12,
    marginBottom: 24,
  },

  statCard: {
    flex: 1,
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

  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  billId: {
    fontSize: 14,
    color: '#4B5563',
  },

  billAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },

});

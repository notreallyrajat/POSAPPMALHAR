import CashierDashboard from '../(src)/features/dashboard/Casheir';
import AdminDashboard from '../(src)/features/dashboard/Admin';
import OwnerDashboard from '../(src)/features/dashboard/Owner';

import { Text, View, StyleSheet } from 'react-native';

import { useAuth } from '../(src)/context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  switch (user?.role) {
    case 'CASHIER':
      return <CashierDashboard />;

    case 'ADMIN':
      return <AdminDashboard />;

    case 'OWNER':
      return <OwnerDashboard />;

    default:
      return (
        <View style={styles.container}>
          <Text>Invalid user role</Text>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
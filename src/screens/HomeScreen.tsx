import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { MainDrawerParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import databaseService from '../services/database';

type HomeScreenNavigationProp = DrawerNavigationProp<MainDrawerParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { logout, user } = useAuth();
  const [statistics, setStatistics] = useState({
    totalItems: 0,
    totalInvoices: 0,
    totalCustomers: 0,
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      const stats = await databaseService.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Failed to load statistics:', error);
      Alert.alert('Error', 'Failed to load dashboard statistics');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadStatistics();
    setIsRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout },
      ]
    );
  };

  const StatCard = ({ title, value, color, onPress }: {
    title: string;
    value: number;
    color: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </TouchableOpacity>
  );

  const MenuCard = ({ title, description, onPress, icon }: {
    title: string;
    description: string;
    onPress: () => void;
    icon: string;
  }) => (
    <TouchableOpacity style={styles.menuCard} onPress={onPress}>
      <View style={styles.menuIcon}>
        <Text style={styles.menuIconText}>{icon}</Text>
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuDescription}>{description}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome back!</Text>
          <Text style={styles.userText}>{user?.email}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dashboard Overview</Text>
        <View style={styles.statsContainer}>
          <StatCard
            title="Total Items"
            value={statistics.totalItems}
            color="#4CAF50"
            onPress={() => navigation.navigate('ItemList')}
          />
          <StatCard
            title="Total Invoices"
            value={statistics.totalInvoices}
            color="#FF9800"
            onPress={() => navigation.navigate('InvoiceList')}
          />
          <StatCard
            title="Total Customers"
            value={statistics.totalCustomers}
            color="#9C27B0"
            onPress={() => navigation.navigate('CustomerList')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Item Management</Text>
        <MenuCard
          title="Items"
          description="View and manage all items"
          icon="📦"
          onPress={() => navigation.navigate('ItemList')}
        />
        <MenuCard
          title="Add Item"
          description="Add new items to inventory"
          icon="➕"
          onPress={() => navigation.navigate('AddItem')}
        />
        <MenuCard
          title="Categories"
          description="Manage item categories"
          icon="📂"
          onPress={() => navigation.navigate('CategoryList')}
        />
        <MenuCard
          title="Inventory"
          description="View stock quantities"
          icon="📊"
          onPress={() => navigation.navigate('Inventory')}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transaction Management</Text>
        <MenuCard
          title="Invoices"
          description="View all sales invoices"
          icon="🧾"
          onPress={() => navigation.navigate('InvoiceList')}
        />
        <MenuCard
          title="Create Invoice"
          description="Create new sales invoice"
          icon="💰"
          onPress={() => navigation.navigate('CreateInvoice')}
        />
        <MenuCard
          title="Customers"
          description="Manage customer information"
          icon="👥"
          onPress={() => navigation.navigate('CustomerList')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  userText: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  logoutButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    marginHorizontal: 4,
    borderRadius: 8,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  statTitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  menuCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  menuIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuIconText: {
    fontSize: 24,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 14,
    color: '#666',
  },
});

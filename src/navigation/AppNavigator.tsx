import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useAuth } from '../context/AuthContext';

// Import screens
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import ItemListScreen from '../screens/ItemListScreen';
import AddItemScreen from '../screens/AddItemScreen';
import EditItemScreen from '../screens/EditItemScreen';
import CategoryListScreen from '../screens/CategoryListScreen';
import InventoryScreen from '../screens/InventoryScreen';
import CustomerListScreen from '../screens/CustomerListScreen';
import AddCustomerScreen from '../screens/AddCustomerScreen';
import EditCustomerScreen from '../screens/EditCustomerScreen';
import InvoiceListScreen from '../screens/InvoiceListScreen';
import CreateInvoiceScreen from '../screens/CreateInvoiceScreen';

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
};

export type MainDrawerParamList = {
  Home: undefined;
  ItemList: undefined;
  AddItem: undefined;
  EditItem: { itemId: number };
  CategoryList: undefined;
  Inventory: undefined;
  CustomerList: undefined;
  AddCustomer: undefined;
  EditCustomer: { customerId: number };
  InvoiceList: undefined;
  CreateInvoice: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator<MainDrawerParamList>();

function MainDrawerNavigator() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2196F3',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        drawerStyle: {
          backgroundColor: '#f8f9fa',
        },
        drawerActiveTintColor: '#2196F3',
        drawerInactiveTintColor: '#666',
      }}>
      <Drawer.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'Dashboard' }}
      />
      <Drawer.Screen 
        name="ItemList" 
        component={ItemListScreen}
        options={{ title: 'Items' }}
      />
      <Drawer.Screen 
        name="AddItem" 
        component={AddItemScreen}
        options={{ title: 'Add Item' }}
      />
      <Drawer.Screen 
        name="CategoryList" 
        component={CategoryListScreen}
        options={{ title: 'Categories' }}
      />
      <Drawer.Screen 
        name="Inventory" 
        component={InventoryScreen}
        options={{ title: 'Inventory' }}
      />
      <Drawer.Screen 
        name="CustomerList" 
        component={CustomerListScreen}
        options={{ title: 'Customers' }}
      />
      <Drawer.Screen 
        name="InvoiceList" 
        component={InvoiceListScreen}
        options={{ title: 'Invoices' }}
      />
    </Drawer.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2196F3',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Stack.Screen 
        name="Main" 
        component={MainDrawerNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="AddItem" 
        component={AddItemScreen}
        options={{ title: 'Add Item' }}
      />
      <Stack.Screen 
        name="EditItem" 
        component={EditItemScreen}
        options={{ title: 'Edit Item' }}
      />
      <Stack.Screen 
        name="AddCustomer" 
        component={AddCustomerScreen}
        options={{ title: 'Add Customer' }}
      />
      <Stack.Screen 
        name="EditCustomer" 
        component={EditCustomerScreen}
        options={{ title: 'Edit Customer' }}
      />
      <Stack.Screen 
        name="CreateInvoice" 
        component={CreateInvoiceScreen}
        options={{ title: 'Create Invoice' }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

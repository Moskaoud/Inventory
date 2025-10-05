import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainDrawerParamList } from '../navigation/AppNavigator';
import databaseService, { Customer, Category, Item } from '../services/database';

type CreateInvoiceScreenNavigationProp = StackNavigationProp<MainDrawerParamList, 'CreateInvoice'>;

interface InvoiceItem {
  id: string;
  itemId: number;
  itemName: string;
  quantity: number;
  price: number;
  extendedAmount: number;
}

export default function CreateInvoiceScreen() {
  const navigation = useNavigation<CreateInvoiceScreenNavigationProp>();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  
  const [formData, setFormData] = useState({
    customerId: '',
    invoiceDate: new Date(),
    showDatePicker: false,
  });
  
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showItemModal, setShowItemModal] = useState(false);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState('');

  const VAT_RATE = 0.15; // 15% VAT

  useEffect(() => {
    loadInitialData();
    generateInvoiceNumber();
  }, []);

  const loadInitialData = async () => {
    try {
      const [customersList, categoriesList, itemsList] = await Promise.all([
        databaseService.getCustomers(),
        databaseService.getCategories(),
        databaseService.getItems()
      ]);
      
      setCustomers(customersList);
      setCategories(categoriesList);
      setItems(itemsList);
      
      if (customersList.length > 0) {
        setFormData(prev => ({ ...prev, customerId: customersList[0].id.toString() }));
      }
      if (categoriesList.length > 0) {
        setSelectedCategory(categoriesList[0].id.toString());
      }
    } catch (error) {
      console.error('Failed to load initial data:', error);
      Alert.alert('Error', 'Failed to load data');
    }
  };

  const generateInvoiceNumber = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    setInvoiceNumber(`INV-${timestamp}-${random}`);
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    const filtered = items.filter(item => item.category_id === parseInt(categoryId));
    setFilteredItems(filtered);
  };

  const handleAddItem = (item: Item) => {
    const existingItemIndex = invoiceItems.findIndex(invItem => invItem.itemId === item.id);
    
    if (existingItemIndex >= 0) {
      // Update existing item quantity
      const updatedItems = [...invoiceItems];
      updatedItems[existingItemIndex].quantity += 1;
      updatedItems[existingItemIndex].extendedAmount = 
        updatedItems[existingItemIndex].quantity * updatedItems[existingItemIndex].price;
      setInvoiceItems(updatedItems);
    } else {
      // Add new item
      const newInvoiceItem: InvoiceItem = {
        id: `${item.id}-${Date.now()}`,
        itemId: item.id,
        itemName: item.name,
        quantity: 1,
        price: item.price,
        extendedAmount: item.price,
      };
      setInvoiceItems([...invoiceItems, newInvoiceItem]);
    }
    
    setShowItemModal(false);
  };

  const handleUpdateItemQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(itemId);
      return;
    }
    
    const updatedItems = invoiceItems.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          quantity,
          extendedAmount: quantity * item.price,
        };
      }
      return item;
    });
    setInvoiceItems(updatedItems);
  };

  const handleRemoveItem = (itemId: string) => {
    setInvoiceItems(invoiceItems.filter(item => item.id !== itemId));
  };

  const calculateTotals = () => {
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.extendedAmount, 0);
    const vatAmount = subtotal * VAT_RATE;
    const totalAmount = subtotal + vatAmount;
    
    return { subtotal, vatAmount, totalAmount };
  };

  const validateForm = () => {
    if (!formData.customerId) {
      Alert.alert('Error', 'Please select a customer');
      return false;
    }
    if (invoiceItems.length === 0) {
      Alert.alert('Error', 'Please add at least one item');
      return false;
    }
    return true;
  };

  const handleSaveInvoice = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const { subtotal, vatAmount, totalAmount } = calculateTotals();
      
      const invoice = {
        invoice_number: invoiceNumber,
        customer_id: parseInt(formData.customerId),
        invoice_date: formData.invoiceDate.toISOString().split('T')[0],
        subtotal,
        vat_amount: vatAmount,
        total_amount: totalAmount,
      };

      const invoiceItemsData = invoiceItems.map(item => ({
        item_id: item.itemId,
        quantity: item.quantity,
        price: item.price,
        extended_amount: item.extendedAmount,
      }));

      await databaseService.addInvoice(invoice, invoiceItemsData);
      
      Alert.alert('Success', 'Invoice created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Failed to create invoice:', error);
      Alert.alert('Error', 'Failed to create invoice');
    } finally {
      setIsLoading(false);
    }
  };

  const renderInvoiceItem = ({ item }: { item: InvoiceItem }) => (
    <View style={styles.invoiceItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.itemName}</Text>
        <Text style={styles.itemPrice}>${item.price.toFixed(2)} each</Text>
      </View>
      
      <View style={styles.quantityControls}>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleUpdateItemQuantity(item.id, item.quantity - 1)}
        >
          <Text style={styles.quantityButtonText}>-</Text>
        </TouchableOpacity>
        
        <TextInput
          style={styles.quantityInput}
          value={item.quantity.toString()}
          onChangeText={(value) => {
            const num = parseInt(value) || 0;
            handleUpdateItemQuantity(item.id, num);
          }}
          keyboardType="numeric"
        />
        
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleUpdateItemQuantity(item.id, item.quantity + 1)}
        >
          <Text style={styles.quantityButtonText}>+</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.itemTotal}>
        <Text style={styles.itemTotalText}>${item.extendedAmount.toFixed(2)}</Text>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.id)}
        >
          <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderItemModal = () => {
    const availableItems = filteredItems.filter(item => 
      item.quantity > 0 && !invoiceItems.some(invItem => invItem.itemId === item.id)
    );

    return (
      <Modal
        visible={showItemModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowItemModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Item</Text>
            
            <View style={styles.categoryPicker}>
              <Picker
                selectedValue={selectedCategory}
                onValueChange={handleCategoryChange}
                style={styles.picker}
              >
                {categories.map((category) => (
                  <Picker.Item
                    key={category.id}
                    label={category.name}
                    value={category.id.toString()}
                  />
                ))}
              </Picker>
            </View>

            <FlatList
              data={availableItems}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.itemOption}
                  onPress={() => handleAddItem(item)}
                >
                  <View style={styles.itemOptionInfo}>
                    <Text style={styles.itemOptionName}>{item.name}</Text>
                    <Text style={styles.itemOptionPrice}>${item.price.toFixed(2)}</Text>
                    <Text style={styles.itemOptionStock}>Stock: {item.quantity}</Text>
                  </View>
                </TouchableOpacity>
              )}
              style={styles.itemsList}
            />

            <TouchableOpacity
              style={styles.cancelModalButton}
              onPress={() => setShowItemModal(false)}
            >
              <Text style={styles.cancelModalButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const { subtotal, vatAmount, totalAmount } = calculateTotals();

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.form}>
          <View style={styles.invoiceHeader}>
            <Text style={styles.invoiceNumber}>Invoice #: {invoiceNumber}</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Customer *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.customerId}
                onValueChange={(value) => setFormData(prev => ({ ...prev, customerId: value }))}
                style={styles.picker}
              >
                {customers.map((customer) => (
                  <Picker.Item
                    key={customer.id}
                    label={customer.name}
                    value={customer.id.toString()}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Invoice Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setFormData(prev => ({ ...prev, showDatePicker: true }))}
            >
              <Text style={styles.dateButtonText}>
                {formData.invoiceDate.toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.itemsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Invoice Items</Text>
              <TouchableOpacity
                style={styles.addItemButton}
                onPress={() => setShowItemModal(true)}
              >
                <Text style={styles.addItemButtonText}>Add Item</Text>
              </TouchableOpacity>
            </View>

            {invoiceItems.length === 0 ? (
              <View style={styles.emptyItems}>
                <Text style={styles.emptyItemsText}>No items added yet</Text>
                <Text style={styles.emptyItemsSubtext}>Tap "Add Item" to get started</Text>
              </View>
            ) : (
              <FlatList
                data={invoiceItems}
                keyExtractor={(item) => item.id}
                renderItem={renderInvoiceItem}
                scrollEnabled={false}
              />
            )}
          </View>

          <View style={styles.totalsSection}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal:</Text>
              <Text style={styles.totalValue}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>VAT (15%):</Text>
              <Text style={styles.totalValue}>${vatAmount.toFixed(2)}</Text>
            </View>
            <View style={[styles.totalRow, styles.finalTotalRow]}>
              <Text style={styles.finalTotalLabel}>Total:</Text>
              <Text style={styles.finalTotalValue}>${totalAmount.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton, isLoading && styles.disabledButton]}
              onPress={handleSaveInvoice}
              disabled={isLoading}
            >
              <Text style={styles.saveButtonText}>
                {isLoading ? 'Creating...' : 'Create Invoice'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {renderItemModal()}

      {formData.showDatePicker && (
        <DateTimePicker
          value={formData.invoiceDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setFormData(prev => ({
              ...prev,
              showDatePicker: false,
              invoiceDate: selectedDate || prev.invoiceDate,
            }));
          }}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 20,
  },
  invoiceHeader: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  invoiceNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#333',
  },
  itemsSection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addItemButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addItemButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyItems: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyItemsText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  emptyItemsSubtext: {
    fontSize: 14,
    color: '#999',
  },
  invoiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: '#666',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantityInput: {
    width: 50,
    textAlign: 'center',
    fontSize: 16,
    marginHorizontal: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
  },
  itemTotal: {
    alignItems: 'flex-end',
  },
  itemTotalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  removeButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  totalsSection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 16,
    color: '#666',
  },
  totalValue: {
    fontSize: 16,
    color: '#333',
  },
  finalTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 8,
    marginTop: 8,
  },
  finalTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  finalTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4caf50',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  categoryPicker: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 16,
  },
  itemsList: {
    maxHeight: 300,
    marginBottom: 16,
  },
  itemOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemOptionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  itemOptionPrice: {
    fontSize: 14,
    color: '#4caf50',
    marginRight: 16,
  },
  itemOptionStock: {
    fontSize: 12,
    color: '#666',
  },
  cancelModalButton: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelModalButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

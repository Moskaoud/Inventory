# Inventory Management System

A comprehensive React Native mobile application for managing inventory, customers, and sales transactions with SQLite database integration.

## Features

### 🔐 Authentication
- Secure login system with email/password validation
- Local authentication (no backend required)
- Demo credentials provided for testing

### 📊 Dashboard
- Real-time statistics overview
- Total items, invoices, and customers count
- Quick navigation to all major features
- Professional business-style interface

### 📦 Item Management
- **Add Items**: Create new inventory items with name, category, price, and quantity
- **Item List**: View all items with search functionality
- **Categories**: Manage item categories (add/edit/delete)
- **Inventory**: Stock monitoring with low stock alerts and total value calculations

### 👥 Customer Management
- Add, edit, and delete customer information
- Customer details include name, phone, and optional email
- Search and filter customers
- Customer data linked to invoices

### 💰 Transaction System
- **Invoice List**: View all sales invoices with customer information
- **Create Invoice**: Comprehensive invoice creation with:
  - Customer selection
  - Date picker for invoice date
  - Auto-generated invoice numbers
  - Category-based item selection
  - Quantity and price management
  - Automatic calculations (subtotal, VAT 15%, total)
  - Real-time inventory updates

### 🎨 UI/UX Features
- Clean, professional business design
- Intuitive navigation with drawer menu
- Responsive layouts for different screen sizes
- Loading states and error handling
- Pull-to-refresh functionality
- Search and filter capabilities

## Technical Stack

- **React Native 0.81.4** - Cross-platform mobile development
- **TypeScript** - Type-safe development
- **React Navigation** - Screen navigation and routing
- **SQLite** - Local database storage
- **AsyncStorage** - User session management
- **React Native Picker** - Dropdown selections
- **React Native Date Picker** - Date selection

## Installation & Setup

### Prerequisites
- Node.js (>=20)
- React Native development environment
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Inventory
```

### 2. Install Dependencies
```bash
npm install
```

### 3. iOS Setup (macOS only)
```bash
cd ios
pod install
cd ..
```

### 4. Run the Application

#### Android
```bash
npm run android
```

#### iOS (macOS only)
```bash
npm run ios
```

### 5. Start Metro Bundler
```bash
npm start
```

## Demo Credentials

Use these credentials to login to the application:

- **Email**: admin@inventory.com
- **Password**: admin123

## Database Schema

The application uses SQLite with the following tables:

### Categories
- `id` (Primary Key)
- `name` (Unique)
- `created_at`

### Items
- `id` (Primary Key)
- `name`
- `category_id` (Foreign Key)
- `price`
- `quantity`
- `created_at`
- `updated_at`

### Customers
- `id` (Primary Key)
- `name`
- `phone`
- `email` (Optional)
- `created_at`
- `updated_at`

### Invoices
- `id` (Primary Key)
- `invoice_number` (Unique)
- `customer_id` (Foreign Key)
- `invoice_date`
- `subtotal`
- `vat_amount`
- `total_amount`
- `created_at`
- `updated_at`

### Invoice Items
- `id` (Primary Key)
- `invoice_id` (Foreign Key)
- `item_id` (Foreign Key)
- `quantity`
- `price`
- `extended_amount`
- `created_at`

## Key Features Implementation

### Invoice Calculations
- **Subtotal**: Sum of all item extended amounts
- **VAT**: 15% of subtotal
- **Total**: Subtotal + VAT
- **Real-time updates**: Calculations update automatically as items are added/modified

### Inventory Management
- **Stock tracking**: Real-time quantity updates
- **Low stock alerts**: Items with quantity ≤ 5 are flagged
- **Out of stock indicators**: Items with 0 quantity
- **Total value calculations**: Quantity × Price for each item

### Data Validation
- **Email validation**: Proper email format checking
- **Required field validation**: All mandatory fields must be filled
- **Numeric validation**: Price and quantity must be valid numbers
- **Duplicate prevention**: Unique constraints on critical fields

## File Structure

```
src/
├── context/
│   └── AuthContext.tsx          # Authentication state management
├── navigation/
│   └── AppNavigator.tsx         # Navigation configuration
├── screens/
│   ├── LoginScreen.tsx          # User authentication
│   ├── HomeScreen.tsx           # Dashboard with statistics
│   ├── ItemListScreen.tsx       # Item management
│   ├── AddItemScreen.tsx        # Add new items
│   ├── EditItemScreen.tsx       # Edit existing items
│   ├── CategoryListScreen.tsx   # Category management
│   ├── InventoryScreen.tsx      # Stock monitoring
│   ├── CustomerListScreen.tsx   # Customer management
│   ├── AddCustomerScreen.tsx    # Add new customers
│   ├── EditCustomerScreen.tsx   # Edit existing customers
│   ├── InvoiceListScreen.tsx    # Invoice listing
│   └── CreateInvoiceScreen.tsx  # Invoice creation
└── services/
    ├── database.ts              # SQLite database operations
    └── auth.ts                  # Authentication logic
```

## Usage Guide

### Getting Started
1. Launch the app and login with demo credentials
2. Navigate through the dashboard to see overview statistics
3. Add some categories and items to build your inventory
4. Create customer records for your clients
5. Generate invoices to track sales

### Managing Inventory
1. Go to **Categories** to add item categories
2. Use **Add Item** to create new inventory items
3. Check **Inventory** for stock levels and values
4. Use **Items** list to edit or delete items

### Processing Sales
1. Navigate to **Create Invoice**
2. Select a customer and set invoice date
3. Add items by category and set quantities
4. Review automatic calculations
5. Save the invoice (inventory will be updated automatically)

### Monitoring Business
1. Check **Dashboard** for key metrics
2. Review **Invoice List** for sales history
3. Monitor **Inventory** for stock levels
4. Manage **Customers** for client information

## Development Notes

- All data is stored locally using SQLite
- The app works offline without internet connection
- Database is initialized with default categories on first run
- Invoice numbers are auto-generated with timestamp and random number
- VAT rate is set to 15% (configurable in code)
- All CRUD operations include proper error handling

## Troubleshooting

### Common Issues

1. **Metro bundler issues**: Clear cache with `npx react-native start --reset-cache`
2. **Android build issues**: Clean project with `cd android && ./gradlew clean`
3. **iOS build issues**: Clean build folder in Xcode or run `cd ios && xcodebuild clean`
4. **Database errors**: The app will create a new database if initialization fails

### Performance Tips
- Use search functionality to filter large lists
- Refresh data using pull-to-refresh gestures
- Close and reopen the app if experiencing slow performance

## Future Enhancements

Potential improvements for future versions:
- Barcode scanning for items
- Export functionality (PDF invoices, CSV reports)
- Multi-currency support
- Advanced reporting and analytics
- Cloud backup and sync
- User roles and permissions
- Inventory alerts and notifications

## License

This project is created for educational and demonstration purposes.

## Support

For technical support or questions about the implementation, please refer to the code comments and documentation within the source files.
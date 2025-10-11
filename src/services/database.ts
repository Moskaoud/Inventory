import SQLite from 'react-native-sqlite-2';

export interface Category {
  id: number;
  name: string;
  created_at: string;
}

export interface Item {
  id: number;
  name: string;
  category_id: number;
  price: number;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email?: string;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  customer_id: number;
  invoice_date: string;
  subtotal: number;
  vat_amount: number;
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: number;
  invoice_id: number;
  item_id: number;
  quantity: number;
  price: number;
  extended_amount: number;
  created_at: string;
}

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async initDatabase(): Promise<void> {
    try {
      this.db = SQLite.openDatabase('InventoryDB.db', '1.0', 'Inventory Database', 200000);
      await this.createTables();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const tables = [
      `CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category_id INTEGER NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories (id)
      )`,
      `CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_number TEXT NOT NULL UNIQUE,
        customer_id INTEGER NOT NULL,
        invoice_date TEXT NOT NULL,
        subtotal REAL NOT NULL DEFAULT 0,
        vat_amount REAL NOT NULL DEFAULT 0,
        total_amount REAL NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers (id)
      )`,
      `CREATE TABLE IF NOT EXISTS invoice_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL,
        item_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        extended_amount REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (invoice_id) REFERENCES invoices (id),
        FOREIGN KEY (item_id) REFERENCES items (id)
      )`
    ];

    for (const sql of tables) {
      await this.executeSql(sql);
    }

    // Insert default categories
    await this.insertDefaultCategories();
  }

  private async insertDefaultCategories(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const defaultCategories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports'];

    for (const categoryName of defaultCategories) {
      try {
        await this.executeSql(
          'INSERT OR IGNORE INTO categories (name) VALUES (?)',
          [categoryName]
        );
      } catch (error) {
        console.log(`Category ${categoryName} already exists or error occurred:`, error);
      }
    }
  }

  private async executeSql(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.transaction((tx) => {
        tx.executeSql(
          sql,
          params,
          (_, result) => resolve(result),
          (_, error) => {
            console.error('SQL Error:', error);
            reject(error);
            return false;
          }
        );
      });
    });
  }

  // Category CRUD operations
  async getCategories(): Promise<Category[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.executeSql('SELECT * FROM categories ORDER BY name');
    const categories: Category[] = [];
    
    for (let i = 0; i < result.rows.length; i++) {
      categories.push(result.rows.item(i));
    }
    
    return categories;
  }

  async addCategory(name: string): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.executeSql(
      'INSERT INTO categories (name) VALUES (?)',
      [name]
    );
    
    return result.insertId;
  }

  async updateCategory(id: number, name: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.executeSql(
      'UPDATE categories SET name = ? WHERE id = ?',
      [name, id]
    );
  }

  async deleteCategory(id: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.executeSql('DELETE FROM categories WHERE id = ?', [id]);
  }

  // Item CRUD operations
  async getItems(): Promise<Item[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.executeSql(`
      SELECT i.*, c.name as category_name 
      FROM items i 
      LEFT JOIN categories c ON i.category_id = c.id 
      ORDER BY i.name
    `);
    
    const items: Item[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      items.push(result.rows.item(i));
    }
    
    return items;
  }

  async addItem(item: Omit<Item, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.executeSql(
      'INSERT INTO items (name, category_id, price, quantity) VALUES (?, ?, ?, ?)',
      [item.name, item.category_id, item.price, item.quantity]
    );
    
    return result.insertId;
  }

  async updateItem(id: number, item: Partial<Item>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const fields = [];
    const values = [];
    
    if (item.name !== undefined) {
      fields.push('name = ?');
      values.push(item.name);
    }
    if (item.category_id !== undefined) {
      fields.push('category_id = ?');
      values.push(item.category_id);
    }
    if (item.price !== undefined) {
      fields.push('price = ?');
      values.push(item.price);
    }
    if (item.quantity !== undefined) {
      fields.push('quantity = ?');
      values.push(item.quantity);
    }
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    await this.executeSql(
      `UPDATE items SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  async deleteItem(id: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.executeSql('DELETE FROM items WHERE id = ?', [id]);
  }

  // Customer CRUD operations
  async getCustomers(): Promise<Customer[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.executeSql('SELECT * FROM customers ORDER BY name');
    const customers: Customer[] = [];
    
    for (let i = 0; i < result.rows.length; i++) {
      customers.push(result.rows.item(i));
    }
    
    return customers;
  }

  async addCustomer(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.executeSql(
      'INSERT INTO customers (name, phone, email) VALUES (?, ?, ?)',
      [customer.name, customer.phone, customer.email || null]
    );
    
    return result.insertId;
  }

  async updateCustomer(id: number, customer: Partial<Customer>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const fields = [];
    const values = [];
    
    if (customer.name !== undefined) {
      fields.push('name = ?');
      values.push(customer.name);
    }
    if (customer.phone !== undefined) {
      fields.push('phone = ?');
      values.push(customer.phone);
    }
    if (customer.email !== undefined) {
      fields.push('email = ?');
      values.push(customer.email || null);
    }
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    await this.executeSql(
      `UPDATE customers SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  async deleteCustomer(id: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.executeSql('DELETE FROM customers WHERE id = ?', [id]);
  }

  // Invoice CRUD operations
  async getInvoices(): Promise<Invoice[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.executeSql(`
      SELECT i.*, c.name as customer_name 
      FROM invoices i 
      LEFT JOIN customers c ON i.customer_id = c.id 
      ORDER BY i.invoice_date DESC
    `);
    
    const invoices: Invoice[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      invoices.push(result.rows.item(i));
    }
    
    return invoices;
  }

  async addInvoice(invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>, invoiceItems: Omit<InvoiceItem, 'id' | 'invoice_id' | 'created_at'>[]): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      this.db!.transaction((tx) => {
        // Insert invoice
        tx.executeSql(
          'INSERT INTO invoices (invoice_number, customer_id, invoice_date, subtotal, vat_amount, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
          [invoice.invoice_number, invoice.customer_id, invoice.invoice_date, invoice.subtotal, invoice.vat_amount, invoice.total_amount],
          (_, invoiceResult) => {
            const invoiceId = invoiceResult.insertId;
            
            // Insert invoice items
            let itemsCompleted = 0;
            const totalItems = invoiceItems.length;
            
            if (totalItems === 0) {
              resolve(1);
              return;
            }
            
            for (const item of invoiceItems) {
              tx.executeSql(
                'INSERT INTO invoice_items (invoice_id, item_id, quantity, price, extended_amount) VALUES (?, ?, ?, ?, ?)',
                [invoiceId, item.item_id, item.quantity, item.price, item.extended_amount],
                () => {
                  // Update item quantity
                  tx.executeSql(
                    'UPDATE items SET quantity = quantity - ? WHERE id = ?',
                    [item.quantity, item.item_id],
                    () => {
                      itemsCompleted++;
                      if (itemsCompleted === totalItems) {
                        resolve(1);
                      }
                    },
                    (_, error) => {
                      console.error('Error updating item quantity:', error);
                      itemsCompleted++;
                      if (itemsCompleted === totalItems) {
                        resolve(1);
                      }
                      return false;
                    }
                  );
                },
                (_, error) => {
                  console.error('Error inserting invoice item:', error);
                  itemsCompleted++;
                  if (itemsCompleted === totalItems) {
                    resolve(1);
                  }
                  return false;
                }
              );
            }
          },
          (_, error) => {
            console.error('Error inserting invoice:', error);
            reject(error);
            return false;
          }
        );
      });
    });
  }

  // Statistics
  async getStatistics(): Promise<{totalItems: number; totalInvoices: number; totalCustomers: number}> {
    if (!this.db) throw new Error('Database not initialized');
    
    const [itemsResult, invoicesResult, customersResult] = await Promise.all([
      this.executeSql('SELECT COUNT(*) as count FROM items'),
      this.executeSql('SELECT COUNT(*) as count FROM invoices'),
      this.executeSql('SELECT COUNT(*) as count FROM customers')
    ]);
    
    return {
      totalItems: itemsResult.rows.item(0).count,
      totalInvoices: invoicesResult.rows.item(0).count,
      totalCustomers: customersResult.rows.item(0).count,
    };
  }

  async closeDatabase(): Promise<void> {
    if (this.db) {
      // react-native-sqlite-2 doesn't have a close method
      this.db = null;
    }
  }
}

export default new DatabaseService();
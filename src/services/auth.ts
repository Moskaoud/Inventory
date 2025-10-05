import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  email: string;
  password: string;
}

class AuthService {
  private readonly STORAGE_KEY = 'inventory_user';

  async login(email: string, password: string): Promise<boolean> {
    try {
      // For demo purposes, we'll use simple local authentication
      // In a real app, this would be handled by a backend service
      const storedUser = await AsyncStorage.getItem(this.STORAGE_KEY);
      
      if (storedUser) {
        const user: User = JSON.parse(storedUser);
        return user.email === email && user.password === password;
      }
      
      // Default credentials for demo
      if (email === 'admin@inventory.com' && password === 'admin123') {
        await this.saveUser({ email, password });
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }

  async register(email: string, password: string): Promise<boolean> {
    try {
      const user: User = { email, password };
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  }

  async saveUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Save user error:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const storedUser = await AsyncStorage.getItem(this.STORAGE_KEY);
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error('Get user error:', error);
      return null;
    }
  }

  async logout(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return user !== null;
    } catch (error) {
      console.error('Authentication check error:', error);
      return false;
    }
  }

  // Email validation
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Password validation
  isValidPassword(password: string): boolean {
    return password.length >= 6;
  }
}

export default new AuthService();

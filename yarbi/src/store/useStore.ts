import { create } from 'zustand';
import { saveData, loadData, generateStoreId } from '../firebase';

// ===== الواجهات =====
export interface Product {
  id: string;
  name: string;
  nameAr: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  categoryAr: string;
  description: string;
  descriptionAr: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  featured: boolean;
  badge?: string;
  specs?: string[];
}

export interface Category {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  count: number;
}

export interface Banner {
  id: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  image: string;
  buttonText: string;
  buttonTextAr: string;
  gradient: string;
  link: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface StoreSettings {
  storeName: string;
  storeNameAr: string;
  storeSlogan: string;
  storeSloganAr: string;
  primaryColor: string;
  secondaryColor: string;
  currency: string;
  currencyAr: string;
  currencySymbol: string;
  phone: string;
  email: string;
  address: string;
  addressAr: string;
  shippingCost: number;
  freeShippingMin: number;
  facebookPixelId: string;
  tiktokPixelId: string;
  facebookUrl: string;
  instagramUrl: string;
  whatsappNumber: string;
  tiktokUrl: string;
  adminPassword: string;
}

interface AppState {
  products: Product[];
  categories: Category[];
  banners: Banner[];
  cart: CartItem[];
  settings: StoreSettings;
  isCartOpen: boolean;
  isAdminOpen: boolean;
  activeTab: string;
  searchQuery: string;
  selectedCategory: string;
  isCheckoutOpen: boolean;
  orders: any[];
  favorites: string[];
  notifications: any[];
  unreadNotifications: number;
  storeId: string;
  isOnline: boolean;
  lastSync: string | null;

  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  toggleAdmin: () => void;
  setActiveTab: (tab: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setIsCheckoutOpen: (open: boolean) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  addCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  updateBanner: (id: string, data: Partial<Banner>) => void;
  addBanner: (banner: Banner) => void;
  deleteBanner: (id: string) => void;
  updateSettings: (settings: Partial<StoreSettings>) => void;
  toggleFavorite: (productId: string) => void;
  addOrder: (order: any) => void;
  updateOrderStatus: (orderId: string, status: string) => void;
  markNotificationsAsRead: () => void;
  clearNotifications: () => void;
  formatPrice: (price: number) => string;
  publishToCloud: () => Promise<void>;
  loadFromCloud: (id: string) => Promise<boolean>;
  getShareLink: () => string;
}

// ===== الأقسام الافتراضية =====
const defaultCategories: Category[] = [
  { id: '1', name: 'Perfumes', nameAr: 'العطور', icon: '🧴', count: 0 },
  { id: '2', name: 'Cookware', nameAr: 'الأواني والمطبخ', icon: '🍳', count: 0 },
  { id: '3', name: 'Smartphones', nameAr: 'الهواتف الذكية', icon: '📱', count: 0 },
  { id: '4', name: 'Headphones', nameAr: 'السماعات', icon: '🎧', count: 0 },
  { id: '5', name: 'Smartwatches', nameAr: 'الساعات الذكية', icon: '⌚', count: 0 },
  { id: '6', name: 'Accessories', nameAr: 'الإكسسوارات', icon: '🔌', count: 0 },
  { id: '7', name: 'Gaming', nameAr: 'الألعاب', icon: '🎮', count: 0 },
  { id: '8', name: 'Hair', nameAr: 'العناية بالشعر', icon: '💇', count: 0 },
];

const defaultBanners: Banner[] = [
  {
    id: '1', title: 'BH Cosmétiques TRD', titleAr: 'BH Cosmétiques TRD',
    subtitle: 'Beauty Products', subtitleAr: 'مستحضرات التجميل والعناية بالجمال',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=500&fit=crop',
    buttonText: 'Shop Now', buttonTextAr: 'تسوق الآن',
    gradient: 'from-pink-900 via-purple-800 to-indigo-900', link: '#products'
  },
  {
    id: '2', title: 'New Collection', titleAr: 'مجموعة جديدة',
    subtitle: 'Shop Now', subtitleAr: 'تسوق الآن مع خصومات حصرية',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=500&fit=crop',
    buttonText: 'Explore', buttonTextAr: 'اكتشف',
    gradient: 'from-purple-900 via-pink-800 to-red-900', link: '#products'
  }
];

const defaultSettings: StoreSettings = {
  storeName: 'BH Cosmétiques TRD',
  storeNameAr: 'BH Cosmétiques TRD',
  storeSlogan: 'Your destination for premium cosmetics',
  storeSloganAr: 'وجهتك لمستحضرات التجميل ومنتجات العناية بالجمال',
  primaryColor: '#ec4899',
  secondaryColor: '#8b5cf6',
  currency: 'MAD',
  currencyAr: 'د.م',
  currencySymbol: 'د.م',
  phone: '+212 6 79 34 12 49',
  email: 'info@bhcosmetics-trd.ma',
  address: 'Taroudant, Morocco',
  addressAr: 'تارودانت، المغرب',
  shippingCost: 30,
  freeShippingMin: 300,
  facebookPixelId: '',
  tiktokPixelId: '',
  facebookUrl: 'https://www.facebook.com/hmza.elaali.5',
  instagramUrl: 'https://instagram.com/bhcosmetics-trd',
  whatsappNumber: '+212679341249',
  tiktokUrl: 'https://tiktok.com/@bhcosmetics-trd',
  adminPassword: '20070609',
};

// ===== تهيئة المتجر =====
const storeId = generateStoreId();
const localData = localStorage.getItem(`store-${storeId}`);
const initialData = localData ? JSON.parse(localData) : {};

// ===== إنشاء المتجر =====
export const useStore = create<AppState>((set, get) => ({
  products: initialData.products || [],
  categories: initialData.categories || defaultCategories,
  banners: initialData.banners || defaultBanners,
  cart: [],
  settings: { ...defaultSettings, ...(initialData.settings || {}) },
  isCartOpen: false,
  isAdminOpen: false,
  activeTab: 'dashboard',
  searchQuery: '',
  selectedCategory: '',
  isCheckoutOpen: false,
  orders: initialData.orders || [],
  favorites: [],
  notifications: initialData.notifications || [],
  unreadNotifications: 0,
  storeId,
  isOnline: false,
  lastSync: null,

  // تحميل تلقائي من السحابة
  ...((): Partial<AppState> => {
    setTimeout(async () => {
      const cloudData = await loadData(storeId);
      if (cloudData && cloudData.products && cloudData.products.length > 0) {
        set({
          products: cloudData.products,
          categories: cloudData.categories || defaultCategories,
          banners: cloudData.banners || defaultBanners,
          settings: { ...defaultSettings, ...(cloudData.settings || {}) },
          orders: cloudData.orders || [],
          isOnline: true,
          lastSync: new Date().toLocaleString('ar-SA'),
        });
      }
    }, 1000);
    return {};
  })(),

  // ===== حفظ مع مزامنة تلقائية =====
  addToCart: (product) => {
    set((state) => {
      const existing = state.cart.find((item) => item.product.id === product.id);
      if (existing) {
        return { cart: state.cart.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) };
      }
      return { cart: [...state.cart, { product, quantity: 1 }] };
    });
  },

  removeFromCart: (productId) => set((state) => ({ cart: state.cart.filter((item) => item.product.id !== productId) })),

  updateQuantity: (productId, quantity) => set((state) => ({
    cart: quantity === 0 ? state.cart.filter((item) => item.product.id !== productId) : state.cart.map((item) => item.product.id === productId ? { ...item, quantity } : item)
  })),

  clearCart: () => set({ cart: [] }),
  toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
  toggleAdmin: () => set((state) => ({ isAdminOpen: !state.isAdminOpen })),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setIsCheckoutOpen: (open) => set({ isCheckoutOpen: open }),

  updateProduct: (id, data) => {
    set((state) => {
      const products = state.products.map((p) => p.id === id ? { ...p, ...data } : p);
      return { products };
    });
    get().publishToCloud();
  },

  addProduct: (product) => {
    set((state) => ({ products: [...state.products, product] }));
    get().publishToCloud();
  },

  deleteProduct: (id) => {
    set((state) => ({ products: state.products.filter((p) => p.id !== id) }));
    get().publishToCloud();
  },

  updateCategory: (id, data) => {
    set((state) => ({ categories: state.categories.map((c) => c.id === id ? { ...c, ...data } : c) }));
    get().publishToCloud();
  },

  addCategory: (category) => {
    set((state) => ({ categories: [...state.categories, category] }));
    get().publishToCloud();
  },

  deleteCategory: (id) => {
    set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }));
    get().publishToCloud();
  },

  updateBanner: (id, data) => {
    set((state) => ({ banners: state.banners.map((b) => b.id === id ? { ...b, ...data } : b) }));
    get().publishToCloud();
  },

  addBanner: (banner) => {
    set((state) => ({ banners: [...state.banners, banner] }));
    get().publishToCloud();
  },

  deleteBanner: (id) => {
    set((state) => ({ banners: state.banners.filter((b) => b.id !== id) }));
    get().publishToCloud();
  },

  updateSettings: (settings) => {
    set((state) => ({ settings: { ...state.settings, ...settings } }));
    get().publishToCloud();
  },

  toggleFavorite: (productId) => set((state) => ({
    favorites: state.favorites.includes(productId) ? state.favorites.filter((id) => id !== productId) : [...state.favorites, productId]
  })),

  addOrder: (order) => {
    set((state) => ({
      orders: [...state.orders, { ...order, id: Date.now().toString(), date: new Date().toISOString(), status: 'pending' }],
      notifications: [{ id: Date.now().toString(), type: 'new_order', title: 'طلب جديد! 🎉', message: `طلب من ${order.customer?.name || 'عميل'}`, read: false, date: new Date().toISOString() }, ...state.notifications],
      unreadNotifications: state.unreadNotifications + 1
    }));
    get().publishToCloud();
  },

  updateOrderStatus: (orderId, status) => {
    set((state) => ({ orders: state.orders.map((o) => o.id === orderId ? { ...o, status } : o) }));
    get().publishToCloud();
  },

  markNotificationsAsRead: () => set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })), unreadNotifications: 0 })),

  clearNotifications: () => set({ notifications: [], unreadNotifications: 0 }),

  formatPrice: (price: number) => {
    const { settings } = get();
    return `${price.toLocaleString('ar-SA')} ${settings.currencyAr}`;
  },

  // ===== نشر على السحابة =====
  publishToCloud: async () => {
    const state = get();
    const data = {
      products: state.products,
      categories: state.categories,
      banners: state.banners,
      settings: state.settings,
      orders: state.orders,
    };
    
    // حفظ محلي
    localStorage.setItem(`store-${storeId}`, JSON.stringify(data));
    
    // رفع للسحابة
    const success = await saveData(storeId, data);
    if (success) {
      set({ isOnline: true, lastSync: new Date().toLocaleString('ar-SA') });
    }
  },

  // ===== تحميل من السحابة =====
  loadFromCloud: async (id: string) => {
    const data = await loadData(id);
    if (data) {
      set({
        products: data.products || [],
        categories: data.categories || defaultCategories,
        banners: data.banners || defaultBanners,
        settings: { ...defaultSettings, ...(data.settings || {}) },
        orders: data.orders || [],
        isOnline: true,
        lastSync: new Date().toLocaleString('ar-SA'),
      });
      localStorage.setItem(`store-${id}`, JSON.stringify(data));
      return true;
    }
    return false;
  },

  // ===== رابط المشاركة =====
  getShareLink: () => {
    return `${window.location.origin}${window.location.pathname}?store=${storeId}`;
  },
}));

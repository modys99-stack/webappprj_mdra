import { 
  collection, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp, 
  query, 
  orderBy, 
  onSnapshot 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Product, Article, Video, ShopSettings, Order, StaffUser } from '../types';
import { DEFAULT_PRODUCTS, DEFAULT_ARTICLES, DEFAULT_VIDEOS, DEFAULT_SETTINGS } from './defaultData';

// --- LOCAL STORAGE PERSISTENCE FALLBACKS ---
const PRODUCTS_KEY = 'focus_local_products';
const ARTICLES_KEY = 'focus_local_articles';
const VIDEOS_KEY = 'focus_local_videos';
const SETTINGS_KEY = 'focus_local_settings';
const ORDERS_KEY = 'focus_local_orders';
const STAFF_USERS_KEY = 'focus_local_staff_users';

export const DEFAULT_STAFF_USERS: StaffUser[] = [
  {
    id: 'staff-s1',
    name: 'Mody Super Admin',
    email: 'info@focusprojector.com',
    role: 'super_admin',
    password: 'focus123'
  },
  {
    id: 'staff-o1',
    name: 'Budi Operator',
    email: 'operator@focusprojector.com',
    role: 'operator',
    password: 'operator123'
  }
];

function loadLocal<T>(key: string, defaultVal: T): T {

  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function saveLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Error saving local state:', e);
  }
}

// --- CONFIG AUTO-SEEDING ---
export async function seedDatabaseIfEmpty() {
  try {
    // Check products
    const prodCol = collection(db, 'products');
    const prodSnapshot = await getDocs(prodCol);
    
    if (prodSnapshot.empty) {
      console.log('Database empty. Preparing to seed initial data...');
      
      // Seed products
      for (const prod of DEFAULT_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), {
          ...prod,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      
      // Seed articles
      for (const art of DEFAULT_ARTICLES) {
        await setDoc(doc(db, 'articles', art.id), {
          ...art,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      
      // Seed videos
      for (const vid of DEFAULT_VIDEOS) {
        await setDoc(doc(db, 'videos', vid.id), {
          ...vid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      
      // Seed shop settings
      await setDoc(doc(db, 'shopSettings', 'profile'), {
        ...DEFAULT_SETTINGS,
        updatedAt: serverTimestamp()
      });
      
      // Seed staff users
      for (const staff of DEFAULT_STAFF_USERS) {
        await setDoc(doc(db, 'staffUsers', staff.id), {
          ...staff,
          createdAt: serverTimestamp()
        });
      }
      
      console.log('Database seeded successfully with premium items and staff accounts!');
    }
  } catch (error) {
    console.warn('Silent seeding error (mostly offline context):', error);
  }
}

// --- PRODUCTS CRUD ---
export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(d => ({ ...d.data() } as Product));
    if (data.length > 0) {
      saveLocal(PRODUCTS_KEY, data);
      return data;
    }
  } catch (error) {
    console.warn('Firebase products fetch failed. Falling back to local cache/defaults. Error:', error);
  }
  return loadLocal(PRODUCTS_KEY, DEFAULT_PRODUCTS);
}

export async function addProduct(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  // Sync local cache
  const local = loadLocal<Product[]>(PRODUCTS_KEY, DEFAULT_PRODUCTS);
  const updated = [product, ...local.filter(p => p.id !== product.id)];
  saveLocal(PRODUCTS_KEY, updated);

  try {
    await setDoc(doc(db, 'products', product.id), {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function modifyProduct(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  // Sync local cache
  const local = loadLocal<Product[]>(PRODUCTS_KEY, DEFAULT_PRODUCTS);
  const updated = local.map(p => p.id === product.id ? product : p);
  saveLocal(PRODUCTS_KEY, updated);

  try {
    await setDoc(doc(db, 'products', product.id), {
      ...product,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  // Sync local cache
  const local = loadLocal<Product[]>(PRODUCTS_KEY, DEFAULT_PRODUCTS);
  const updated = local.filter(p => p.id !== productId);
  saveLocal(PRODUCTS_KEY, updated);

  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    console.warn('Firestore delete failed, using local persistence sync.', error);
  }
}

// --- ARTICLES CRUD ---
export async function fetchArticles(): Promise<Article[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(d => ({ ...d.data() } as Article));
    if (data.length > 0) {
      saveLocal(ARTICLES_KEY, data);
      return data;
    }
  } catch (error) {
    console.warn('Firebase articles fetch failed. Falling back to local cache/defaults. Error:', error);
  }
  return loadLocal(ARTICLES_KEY, DEFAULT_ARTICLES);
}

export async function addArticle(article: Article): Promise<void> {
  const path = `articles/${article.id}`;
  // Sync local cache
  const local = loadLocal<Article[]>(ARTICLES_KEY, DEFAULT_ARTICLES);
  const updated = [article, ...local.filter(a => a.id !== article.id)];
  saveLocal(ARTICLES_KEY, updated);

  try {
    await setDoc(doc(db, 'articles', article.id), {
      ...article,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function modifyArticle(article: Article): Promise<void> {
  const path = `articles/${article.id}`;
  // Sync local cache
  const local = loadLocal<Article[]>(ARTICLES_KEY, DEFAULT_ARTICLES);
  const updated = local.map(a => a.id === article.id ? article : a);
  saveLocal(ARTICLES_KEY, updated);

  try {
    await setDoc(doc(db, 'articles', article.id), {
      ...article,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function removeArticle(articleId: string): Promise<void> {
  const path = `articles/${articleId}`;
  // Sync local cache
  const local = loadLocal<Article[]>(ARTICLES_KEY, DEFAULT_ARTICLES);
  const updated = local.filter(a => a.id !== articleId);
  saveLocal(ARTICLES_KEY, updated);

  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    console.warn('Firestore delete failed, using local persistence sync.', error);
  }
}

// --- VIDEOS CRUD ---
export async function fetchVideos(): Promise<Video[]> {
  const path = 'videos';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(d => ({ ...d.data() } as Video));
    if (data.length > 0) {
      saveLocal(VIDEOS_KEY, data);
      return data;
    }
  } catch (error) {
    console.warn('Firebase videos fetch failed. Falling back to local cache/defaults. Error:', error);
  }
  return loadLocal(VIDEOS_KEY, DEFAULT_VIDEOS);
}

export async function addVideo(video: Video): Promise<void> {
  const path = `videos/${video.id}`;
  // Sync local cache
  const local = loadLocal<Video[]>(VIDEOS_KEY, DEFAULT_VIDEOS);
  const updated = [video, ...local.filter(v => v.id !== video.id)];
  saveLocal(VIDEOS_KEY, updated);

  try {
    await setDoc(doc(db, 'videos', video.id), {
      ...video,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function modifyVideo(video: Video): Promise<void> {
  const path = `videos/${video.id}`;
  // Sync local cache
  const local = loadLocal<Video[]>(VIDEOS_KEY, DEFAULT_VIDEOS);
  const updated = local.map(v => v.id === video.id ? video : v);
  saveLocal(VIDEOS_KEY, updated);

  try {
    await setDoc(doc(db, 'videos', video.id), {
      ...video,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function removeVideo(videoId: string): Promise<void> {
  const path = `videos/${videoId}`;
  // Sync local cache
  const local = loadLocal<Video[]>(VIDEOS_KEY, DEFAULT_VIDEOS);
  const updated = local.filter(v => v.id !== videoId);
  saveLocal(VIDEOS_KEY, updated);

  try {
    await deleteDoc(doc(db, 'videos', videoId));
  } catch (error) {
    console.warn('Firestore delete failed, using local persistence sync.', error);
  }
}

// --- SHOP SETTINGS CRUD ---
export async function fetchShopSettings(): Promise<ShopSettings> {
  const path = 'shopSettings/profile';
  try {
    const docRef = doc(db, 'shopSettings', 'profile');
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      const data = snapshot.data() as ShopSettings;
      saveLocal(SETTINGS_KEY, data);
      return data;
    }
  } catch (error) {
    console.warn('Firebase shopSettings fetch failed. Falling back to local cache/defaults. Error:', error);
  }
  return loadLocal(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export async function updateShopSettings(settings: ShopSettings): Promise<void> {
  const path = `shopSettings/${settings.id}`;
  saveLocal(SETTINGS_KEY, settings);

  try {
    await setDoc(doc(db, 'shopSettings', settings.id), {
      ...settings,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore update failed, using local settings cache.', error);
  }
}

// --- ORDERS CRUD & LISTENERS ---
export async function createOrder(order: Order): Promise<void> {
  const path = `orders/${order.id}`;
  // Sync local
  const local = loadLocal<Order[]>(ORDERS_KEY, []);
  const updated = [order, ...local.filter(o => o.id !== order.id)];
  saveLocal(ORDERS_KEY, updated);

  try {
    await setDoc(doc(db, 'orders', order.id), {
      ...order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write order failed, using local persistence sync.', error);
  }
}

export async function fetchAllOrders(): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(d => ({ ...d.data() } as Order));
    if (data.length > 0) {
      saveLocal(ORDERS_KEY, data);
      return data;
    }
  } catch (error) {
    console.warn('Firebase orders fetch failed. Falling back to local cache/defaults. Error:', error);
  }
  return loadLocal<Order[]>(ORDERS_KEY, []);
}

export async function getSingleOrder(orderId: string): Promise<Order | null> {
  const path = `orders/${orderId}`;
  try {
    const snapshot = await getDoc(doc(db, 'orders', orderId));
    if (snapshot.exists()) {
      return snapshot.data() as Order;
    }
  } catch (error) {
    console.warn('Firestore order get failed, reading from local storage.', error);
  }
  const local = loadLocal<Order[]>(ORDERS_KEY, []);
  return local.find(o => o.id === orderId) || null;
}

export async function updateOrderStatus(orderId: string, paymentStatus: string, orderStatus: string): Promise<void> {
  const path = `orders/${orderId}`;
  const local = loadLocal<Order[]>(ORDERS_KEY, []);
  const updated = local.map(o => o.id === orderId ? { ...o, paymentStatus, orderStatus } : o);
  saveLocal(ORDERS_KEY, updated);

  try {
    await updateDoc(doc(db, 'orders', orderId), {
      paymentStatus,
      orderStatus,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore order status update failed, synced locally.', error);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  const local = loadLocal<Order[]>(ORDERS_KEY, []);
  const updated = local.filter(o => o.id !== orderId);
  saveLocal(ORDERS_KEY, updated);

  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    console.warn('Firestore delete order failed, synced locally.', error);
  }
}

// --- STAFF USERS CRUD & INTERFACE ---
export async function authenticateStaff(email: string, passwordString: string): Promise<StaffUser | null> {
  try {
    const q = collection(db, 'staffUsers');
    const snapshot = await getDocs(q);
    const staffList = snapshot.docs.map(d => d.data() as StaffUser);
    
    const matched = staffList.find(s => s.email.toLowerCase() === email.toLowerCase() && s.password === passwordString);
    if (matched) return matched;
  } catch (err) {
    console.warn('Firebase staff auth fetch failed, looking up cache/defaults:', err);
  }
  const localStaff = loadLocal<StaffUser[]>(STAFF_USERS_KEY, DEFAULT_STAFF_USERS);
  return localStaff.find(s => s.email.toLowerCase() === email.toLowerCase() && s.password === passwordString) || null;
}

export async function fetchStaffUsers(): Promise<StaffUser[]> {
  const path = 'staffUsers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(d => ({ ...d.data() } as StaffUser));
    if (data.length > 0) {
      saveLocal(STAFF_USERS_KEY, data);
      return data;
    }
  } catch (error) {
    console.warn('Firebase staffUsers fetch failed. Falling back to local cache/defaults. Error:', error);
  }
  return loadLocal(STAFF_USERS_KEY, DEFAULT_STAFF_USERS);
}

export async function addStaffUser(staff: StaffUser): Promise<void> {
  const path = `staffUsers/${staff.id}`;
  const local = loadLocal<StaffUser[]>(STAFF_USERS_KEY, DEFAULT_STAFF_USERS);
  const updated = [staff, ...local.filter(s => s.id !== staff.id)];
  saveLocal(STAFF_USERS_KEY, updated);

  try {
    await setDoc(doc(db, 'staffUsers', staff.id), {
      ...staff,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function modifyStaffUser(staff: StaffUser): Promise<void> {
  const path = `staffUsers/${staff.id}`;
  const local = loadLocal<StaffUser[]>(STAFF_USERS_KEY, DEFAULT_STAFF_USERS);
  const updated = local.map(s => s.id === staff.id ? staff : s);
  saveLocal(STAFF_USERS_KEY, updated);

  try {
    await setDoc(doc(db, 'staffUsers', staff.id), {
      ...staff,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore write failed, using local persistence sync.', error);
  }
}

export async function removeStaffUser(staffId: string): Promise<void> {
  const path = `staffUsers/${staffId}`;
  const local = loadLocal<StaffUser[]>(STAFF_USERS_KEY, DEFAULT_STAFF_USERS);
  const updated = local.filter(s => s.id !== staffId);
  saveLocal(STAFF_USERS_KEY, updated);

  try {
    await deleteDoc(doc(db, 'staffUsers', staffId));
  } catch (error) {
    console.warn('Firestore delete failed, using local persistence sync.', error);
  }
}


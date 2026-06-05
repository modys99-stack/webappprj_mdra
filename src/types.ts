export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  lumens: number;
  resolution: string;
  condition: string;
  description: string;
  imageUrl: string;
  iconName: string;
  status: 'Tersedia' | 'Terjual';
  createdAt?: any;
  updatedAt?: any;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  imageUrl: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Video {
  id: string;
  title: string;
  videoUrl: string;
  description: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface ShopSettings {
  id: string;
  shopName: string;
  aboutTitle: string;
  aboutContent: string;
  address: string;
  phone: string;
  email: string;
  coordinates: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: string;
  paymentStatus: string; // 'PENDING', 'PAID', 'CANCELLED'
  orderStatus: string; // 'DIPROSES', 'DIKIRIM', 'SELESAI'
  items: OrderItem[];
  totalAmount: number;
  createdAt?: any;
  updatedAt?: any;
}

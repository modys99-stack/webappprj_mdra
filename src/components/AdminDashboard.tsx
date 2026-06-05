import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, Edit2, Trash2, Save, FileText, Video as VideoIcon, 
  Settings, ShoppingCart, Tv, Clipboard, Check, RefreshCw, X, AlertTriangle,
  User, Shield, Lock, Eye, EyeOff, Upload, Image as ImageIcon,
  LayoutDashboard, TrendingUp, BarChart3, Printer, Download, Send
} from 'lucide-react';
import { Product, Article, Video, ShopSettings, Order, StaffUser } from '../types';
import { 
  fetchProducts, addProduct, modifyProduct, removeProduct,
  fetchArticles, addArticle, modifyArticle, removeArticle,
  fetchVideos, addVideo, modifyVideo, removeVideo,
  fetchShopSettings, updateShopSettings,
  fetchAllOrders, updateOrderStatus, deleteOrder,
  fetchStaffUsers, addStaffUser, modifyStaffUser, removeStaffUser
} from '../lib/dbHelper';
import { generateInvoicePDF, getWhatsAppInvoiceMessage } from '../lib/pdfHelper';

interface AdminDashboardProps {
  onClose: () => void;
  adminEmail: string;
  currentUser: StaffUser;
}

export default function AdminDashboard({ onClose, adminEmail, currentUser }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'articles' | 'videos' | 'settings' | 'orders' | 'staff'>('dashboard');
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // States for lists
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [revealPasswordId, setRevealPasswordId] = useState<string | null>(null);

  // States for sales visualizer & payment alerts
  const [selectedPaidOrderForNotify, setSelectedPaidOrderForNotify] = useState<Order | null>(null);
  const [hoveredDataPoint, setHoveredDataPoint] = useState<number | null>(null);

  // States for forms / modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingType, setEditingType] = useState<'product' | 'article' | 'video' | 'staff' | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Individual Form inputs
  // 1. Product fields
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodLumens, setProdLumens] = useState(0);
  const [prodResolution, setProdResolution] = useState('');
  const [prodCondition, setProdCondition] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodIconName, setProdIconName] = useState('Tv');
  const [prodStatus, setProdStatus] = useState<'Tersedia' | 'Terjual'>('Tersedia');

  // 2. Article fields
  const [artTitle, setArtTitle] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artCategory, setArtCategory] = useState('');
  const [artImageUrl, setArtImageUrl] = useState('');

  // 3. Video fields
  const [vidTitle, setVidTitle] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidDescription, setVidDescription] = useState('');

  // 4. Shop Settings fields (Direct edit on settings tab)
  const [shopName, setShopName] = useState('');
  const [shopTitle, setShopTitle] = useState('');
  const [shopContent, setShopContent] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopEmail, setShopEmail] = useState('');
  const [shopCoordinates, setShopCoordinates] = useState('');
  const [landingBgStyle, setLandingBgStyle] = useState('bg-slate-50');
  const [heroPhotoUrl, setHeroPhotoUrl] = useState('');
  const [headerLogoText, setHeaderLogoText] = useState('P');
  const [footerText, setFooterText] = useState('');
  const [footerCopyright, setFooterCopyright] = useState('');
  const [contactTitle, setContactTitle] = useState('');
  const [contactSubtitle, setContactSubtitle] = useState('');
  const [establishedText, setEstablishedText] = useState('ESTABLISHED SINCE 2018');
  const [aboutBadgeText, setAboutBadgeText] = useState('Focus Projector Lenteng Agung');
  const [shopServices, setShopServices] = useState<string[]>([]);
  const [newServiceText, setNewServiceText] = useState('');

  // 5. Staff User fields
  const [staffName, setStaffName] = useState('');
  const [staffEmailInput, setStaffEmailInput] = useState('');
  const [staffRole, setStaffRole] = useState<'super_admin' | 'operator'>('operator');
  const [staffPasswordInput, setStaffPasswordInput] = useState('');

  // Fetch all categories dynamically
  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'dashboard') {
        const [prods, ords, setts] = await Promise.all([
          fetchProducts(),
          fetchAllOrders(),
          fetchShopSettings().catch(() => null)
        ]);
        setProducts(prods || []);
        setOrders(ords || []);
        if (setts) setSettings(setts);
      } else if (activeTab === 'products') {
        const data = await fetchProducts();
        setProducts(data);
      } else if (activeTab === 'articles') {
        const data = await fetchArticles();
        setArticles(data);
      } else if (activeTab === 'videos') {
        const data = await fetchVideos();
        setVideos(data);
      } else if (activeTab === 'settings') {
        const data = await fetchShopSettings();
        setSettings(data);
        setShopName(data.shopName);
        setShopTitle(data.aboutTitle);
        setShopContent(data.aboutContent);
        setShopAddress(data.address);
        setShopPhone(data.phone);
        setShopEmail(data.email);
        setShopCoordinates(data.coordinates);
        setLandingBgStyle(data.landingBgStyle || 'bg-slate-50');
        setHeroPhotoUrl(data.heroPhotoUrl || 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80');
        setHeaderLogoText(data.headerLogoText || 'P');
        setFooterText(data.footerText || 'Bengkel & Gudang kerja proyektor seken No.1 di Lenteng Agung, Jakarta Selatan. Terlengkap, teruji 30 parameter QC & real garansi.');
        setFooterCopyright(data.footerCopyright || 'Focus Projector. Hak Cipta Dilindungi Undang-Undang.');
        setContactTitle(data.contactTitle || 'Hubungi CS Online');
        setContactSubtitle(data.contactSubtitle || 'Toko Focus Projector');
        setEstablishedText(data.establishedText || 'ESTABLISHED SINCE 2018');
        setAboutBadgeText(data.aboutBadgeText || 'Focus Projector Lenteng Agung');
        setShopServices(data.services || [
          'Sewa Proyektor Jabodetabek',
          'Ganti Lampu & Regenerasi Chip',
          'Servis Mainboard Cepat & Bergaransi',
          'Konsultasi Throw Ratio Ruang Aula'
        ]);
      } else if (activeTab === 'orders') {
        const data = await fetchAllOrders();
        setOrders(data);
      } else if (activeTab === 'staff') {
        const data = await fetchStaffUsers();
        setStaffList(data);
      }
    } catch (e) {
      console.error('Error fetching CMS data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const showNotification = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => {
      setActionMessage(null);
    }, 3000);
  };

  // Create or Update Actions
  const handleOpenCreateForm = (type: 'product' | 'article' | 'video' | 'staff') => {
    setEditingType(type);
    setSelectedItemId(null);
    
    if (type === 'product') {
      setProdName('');
      setProdBrand('Epson');
      setProdPrice(3200000);
      setProdLumens(3300);
      setProdResolution('XGA (1024x768)');
      setProdCondition('Sangat Baik');
      setProdDescription('');
      setProdImageUrl('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80');
      setProdIconName('Tv');
      setProdStatus('Tersedia');
    } else if (type === 'article') {
      setArtTitle('');
      setArtContent('');
      setArtCategory('Edukasi');
      setArtImageUrl('https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80');
    } else if (type === 'video') {
      setVidTitle('');
      setVidUrl('https://www.youtube.com/embed/dQw4w9WgXcQ');
      setVidDescription('');
    } else if (type === 'staff') {
      setStaffName('');
      setStaffEmailInput('');
      setStaffRole('operator');
      setStaffPasswordInput('');
    }
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (type: 'product' | 'article' | 'video' | 'staff', item: any) => {
    setEditingType(type);
    setSelectedItemId(item.id);

    if (type === 'product') {
      const prod = item as Product;
      setProdName(prod.name);
      setProdBrand(prod.brand);
      setProdPrice(prod.price);
      setProdLumens(prod.lumens);
      setProdResolution(prod.resolution);
      setProdCondition(prod.condition);
      setProdDescription(prod.description);
      setProdImageUrl(prod.imageUrl);
      setProdIconName(prod.iconName);
      setProdStatus(prod.status);
    } else if (type === 'article') {
      const art = item as Article;
      setArtTitle(art.title);
      setArtContent(art.content);
      setArtCategory(art.category);
      setArtImageUrl(art.imageUrl);
    } else if (type === 'video') {
      const vid = item as Video;
      setVidTitle(vid.title);
      setVidUrl(vid.videoUrl);
      setVidDescription(vid.description);
    } else if (type === 'staff') {
      const s = item as StaffUser;
      setStaffName(s.name);
      setStaffEmailInput(s.email);
      setStaffRole(s.role);
      setStaffPasswordInput(s.password || '');
    }
    setIsFormOpen(true);
  };

  const handleProductImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setProdImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleArticleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setArtImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = selectedItemId || `${editingType}-${Date.now()}`;
      if (editingType === 'product') {
        const item: Product = {
          id,
          name: prodName,
          brand: prodBrand,
          price: Number(prodPrice),
          lumens: Number(prodLumens),
          resolution: prodResolution,
          condition: prodCondition,
          description: prodDescription,
          imageUrl: prodImageUrl,
          iconName: prodIconName,
          status: prodStatus
        };
        if (selectedItemId) {
          await modifyProduct(item);
          showNotification('Daftar proyektor sukses diubah!');
        } else {
          await addProduct(item);
          showNotification('Proyektor baru sukses dimasukkan!');
        }
      } else if (editingType === 'article') {
        const item: Article = {
          id,
          title: artTitle,
          content: artContent,
          category: artCategory,
          imageUrl: artImageUrl
        };
        if (selectedItemId) {
          await modifyArticle(item);
          showNotification('Artikel sukses diperbarui!');
        } else {
          await addArticle(item);
          showNotification('Artikel baru sukses diterbitkan!');
        }
      } else if (editingType === 'video') {
        const item: Video = {
          id,
          title: vidTitle,
          videoUrl: vidUrl,
          description: vidDescription
        };
        if (selectedItemId) {
          await modifyVideo(item);
          showNotification('Video berhasil diedit!');
        } else {
          await addVideo(item);
          showNotification('Video demo baru berhasil dipajang!');
        }
      } else if (editingType === 'staff') {
        const item: StaffUser = {
          id,
          name: staffName,
          email: staffEmailInput,
          role: staffRole,
          password: staffPasswordInput
        };
        if (selectedItemId) {
          await modifyStaffUser(item);
          showNotification('User Staff berhasil diperbarui!');
        } else {
          await addStaffUser(item);
          showNotification('User Staff baru berhasil ditambahkan!');
        }
      }
      setIsFormOpen(false);
      loadData();
    } catch (e) {
      console.error(e);
      alert('Gagal menyimpan perubahan. Periksa rules Firestore anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (type: 'product' | 'article' | 'video' | 'staff', id: string) => {
    if (type === 'staff' && id === currentUser.id) {
      alert('Maaf, Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.');
      return;
    }
    if (!confirm('Apakah anda yakin ingin menghapus item ini? Tindakan tidak bisa dibatalkan.')) return;
    setLoading(true);
    try {
      if (type === 'product') {
        await removeProduct(id);
      } else if (type === 'article') {
        await removeArticle(id);
      } else if (type === 'video') {
        await removeVideo(id);
      } else if (type === 'staff') {
        await removeStaffUser(id);
      }
      showNotification('Item berhasil dihapus dari database.');
      loadData();
    } catch (e) {
      console.error(e);
      alert('Gagal menghapus item.');
    } finally {
      setLoading(false);
    }
  };

  // Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated: ShopSettings = {
        id: 'profile',
        shopName,
        aboutTitle: shopTitle,
        aboutContent: shopContent,
        address: shopAddress,
        phone: shopPhone,
        email: shopEmail,
        coordinates: shopCoordinates,
        landingBgStyle,
        heroPhotoUrl,
        headerLogoText,
        footerText,
        footerCopyright,
        services: shopServices,
        contactTitle,
        contactSubtitle,
        establishedText,
        aboutBadgeText
      };
      await updateShopSettings(updated);
      showNotification('Profil toko dan landing page disinkronisasi berhasil!');
    } catch (e) {
      console.error(e);
      alert('Gagal menyimpan profil.');
    } finally {
      setLoading(false);
    }
  };

  // Order Operations
  const handleChangeOrderStatus = async (orderId: string, pStatus: string, oStatus: string) => {
    setLoading(true);
    try {
      // Find the order before status update to see original status
      const originalOrder = orders.find(o => o.id === orderId);

      await updateOrderStatus(orderId, pStatus, oStatus);
      showNotification(`Order ${orderId} sukses diperbarui!`);

      // If status changed to PAID, trigger WhatsApp & PDF Notification
      if (pStatus === 'PAID' && originalOrder && originalOrder.paymentStatus !== 'PAID') {
        const updatedOrder = { ...originalOrder, paymentStatus: 'PAID', orderStatus: oStatus };
        setSelectedPaidOrderForNotify(updatedOrder);
        
        // Auto trigger document generation for the administrator
        try {
          generateInvoicePDF(updatedOrder, settings);
        } catch (pdfErr) {
          console.error("Auto PDF generation failed but proceeding with modal:", pdfErr);
        }
      }

      loadData();
    } catch (err) {
      console.error(err);
      alert('Gagal mengubah status order.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Hapus transaksi order ini?')) return;
    setLoading(true);
    try {
      await deleteOrder(orderId);
      showNotification('Order dihapus!');
      loadData();
    } catch (e) {
      console.error(e);
      alert('Gagal menghapus order.');
    } finally {
      setLoading(false);
    }
  };

  // Memoized Metrics & Dashboard Coordinates
  const totalRevenue = React.useMemo(() => {
    return orders
      .filter(o => o.paymentStatus === 'PAID')
      .reduce((sum, o) => sum + o.totalAmount, 0);
  }, [orders]);

  const paidOrdersCount = React.useMemo(() => {
    return orders.filter(o => o.paymentStatus === 'PAID').length;
  }, [orders]);

  const uniqueClientsCount = React.useMemo(() => {
    const names = new Set(orders.map(o => o.customerName?.trim().toLowerCase()));
    names.delete('');
    return names.size;
  }, [orders]);

  const soldProductsCount = React.useMemo(() => {
    return products.filter(p => p.status === 'Terjual').length;
  }, [products]);

  const availableProductsCount = React.useMemo(() => {
    return products.filter(p => p.status === 'Tersedia').length;
  }, [products]);

  const brandStockData = React.useMemo(() => {
    const brands: Record<string, { brandName: string; tersedia: number; terjual: number; total: number; minPrice: number; maxPrice: number }> = {};
    
    products.forEach(p => {
      const bKey = p.brand?.trim() || "Merek Lain";
      if (!brands[bKey]) {
        brands[bKey] = {
          brandName: bKey,
          tersedia: 0,
          terjual: 0,
          total: 0,
          minPrice: p.price,
          maxPrice: p.price,
        };
      }
      
      if (p.status === 'Tersedia') {
        brands[bKey].tersedia += 1;
      } else {
        brands[bKey].terjual += 1;
      }
      brands[bKey].total += 1;
      brands[bKey].minPrice = Math.min(brands[bKey].minPrice, p.price);
      brands[bKey].maxPrice = Math.max(brands[bKey].maxPrice, p.price);
    });

    return Object.values(brands).sort((a, b) => b.total - a.total);
  }, [products]);

  const getOrderSafeDate = (o: Order) => {
    if (o?.createdAt) {
      if (typeof o.createdAt.toDate === 'function') {
        return o.createdAt.toDate();
      }
      if (o.createdAt.seconds) {
        return new Date(o.createdAt.seconds * 1000);
      }
      const parsed = new Date(o.createdAt);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return new Date();
  };

  const salesChartDetails = React.useMemo(() => {
    // Generate dates for the last 7 calendar days
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });

    // Populate actual or simulated sales per day
    const data = last7Days.map(date => {
      const dateStrKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const dateLabel = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      
      const realPaidAmount = orders
        .filter(o => {
          if (o.paymentStatus !== 'PAID') return false;
          const oDate = getOrderSafeDate(o);
          const oDateKey = `${oDate.getFullYear()}-${String(oDate.getMonth() + 1).padStart(2, '0')}-${String(oDate.getDate()).padStart(2, '0')}`;
          return oDateKey === dateStrKey;
        })
        .reduce((sum, o) => sum + o.totalAmount, 0);

      return {
        dateLabel,
        amount: realPaidAmount
      };
    });

    const maxAmt = Math.max(...data.map(d => d.amount), 1000000);
    
    // Map data to x,y coordinate points for standard bounding box: width=420, height=130
    // X goes from 40 to 460
    // Y goes from 25 to 155
    const computedPoints = data.map((d, i) => {
      const x = 40 + i * (420 / 6);
      const ratio = d.amount / maxAmt;
      const y = 155 - ratio * 125;
      return { x, y, ...d };
    });

    const pointsStr = computedPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const fillStr = computedPoints.length > 0 
      ? `${pointsStr} L ${computedPoints[computedPoints.length - 1].x} 165 L ${computedPoints[0].x} 165 Z` 
      : '';

    return { 
      chartPoints: pointsStr, 
      fillPoints: fillStr, 
      maxAmount: maxAmt, 
      chartData: computedPoints 
    };
  }, [orders]);

  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const exportDailyReportToCSV = () => {
    if (orders.length === 0) {
      alert('Tidak ada data transaksi untuk diekspor.');
      return;
    }

    // Helper to format Date: YYYY-MM-DD
    const formatDateKey = (date: Date) => {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    // Parse safe date for each order
    const getOrderSafeDate = (o: Order) => {
      if (o.createdAt) {
        if (typeof o.createdAt.toDate === 'function') {
          return o.createdAt.toDate();
        }
        if (o.createdAt.seconds) {
          return new Date(o.createdAt.seconds * 1000);
        }
        const parsed = new Date(o.createdAt);
        if (!isNaN(parsed.getTime())) {
          return parsed;
        }
      }
      return new Date();
    };

    // Sort orders by date descending
    const sortedOrders = [...orders].sort((a, b) => {
      const dateA = getOrderSafeDate(a).getTime();
      const dateB = getOrderSafeDate(b).getTime();
      return dateB - dateA;
    });

    // Header for Report with UTF-8 BOM representation for proper excel encoding
    let csvContent = '\uFEFF'; 
    csvContent += "LAPORAN TRANSAKSI HARIAN - FOCUS PROJECTOR LENTENG AGUNG\n";
    csvContent += `Tanggal Unduh: ${formatDateKey(new Date())}\n\n`;

    // Section 1: Ringkasan Harian (Daily Summary Card representation)
    csvContent += "--- RINGKASAN PENJUALAN HARIAN ---\n";
    csvContent += "Tanggal,Jumlah Transaksi,Total Omset Pemasukan (IDR)\n";
    
    const dailySummary: Record<string, { count: number; total: number }> = {};
    sortedOrders.forEach(o => {
      const dateStr = formatDateKey(getOrderSafeDate(o));
      if (!dailySummary[dateStr]) {
        dailySummary[dateStr] = { count: 0, total: 0 };
      }
      dailySummary[dateStr].count += 1;
      dailySummary[dateStr].total += o.totalAmount;
    });

    Object.entries(dailySummary)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .forEach(([dateStr, meta]) => {
        csvContent += `"${dateStr}",${meta.count},${meta.total}\n`;
      });
    
    csvContent += "\n\n";

    // Section 2: Detil Transaksi (Detailed orders list)
    csvContent += "--- DETAIL SELURUH TRANSAKSI ---\n";
    csvContent += "Tanggal,ID Order,Nama Pelanggan,No. HP,Alamat Pengiriman,Metode,Status Pembayaran,Status Pengiriman,Daftar Barang Dipesan,Subtotal (IDR)\n";

    sortedOrders.forEach(o => {
      const dateStr = formatDateKey(getOrderSafeDate(o));
      const itemsStr = o.items.map(item => `${item.productName} (${item.quantity}x)`).join('; ');
      
      const cleanName = o.customerName.replace(/"/g, '""');
      const cleanPhone = o.customerPhone.replace(/"/g, '""');
      const cleanAddress = o.customerAddress.replace(/"/g, '""');
      const cleanItems = itemsStr.replace(/"/g, '""');

      csvContent += `"${dateStr}","${o.id}","${cleanName}","${cleanPhone}","${cleanAddress}","${o.paymentMethod}","${o.paymentStatus}","${o.orderStatus}","${cleanItems}",${o.totalAmount}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Transaksi_Harian_${formatDateKey(new Date())}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('Laporan harian CSV berhasil diunduh!');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Header bar */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${currentUser.role === 'super_admin' ? 'bg-indigo-600' : 'bg-emerald-500'}`} />
            <span className="text-xs font-black text-indigo-700 tracking-wider uppercase font-mono">Content Management System</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
            {currentUser.role === 'super_admin' ? 'RUANG SUPER ADMIN' : 'DASHBOARD OPERATOR'}
          </h1>
          <p className="text-xs text-slate-500 font-bold">
            User: <span className="font-extrabold text-slate-900 font-mono">{currentUser.name}</span> ({currentUser.role === 'super_admin' ? '🔥 Super Admin' : '🛡️ Operator Staff'})
          </p>
        </div>
        
        <button
          onClick={onClose}
          className="px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-50 hover:text-slate-900 shadow-3xs active:translate-y-0.5 cursor-pointer transition-all"
        >
          <X className="w-4 h-4 font-bold" /> KELUAR DASHBOARD
        </button>
      </div>

      {/* Real-time Toast notification */}
      {actionMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 bg-slate-900 border border-slate-700 text-white rounded-2xl shadow-xl font-medium text-xs flex items-center gap-2.5 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Tabs navigation menu bar */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side Rail controls tabs */}
        <div className="lg:col-span-3 space-y-3">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col space-y-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 px-2 block">Daftar Menu Data</span>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2.5 transition text-left cursor-pointer border ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white border-transparent shadow-xs'
                  : 'bg-white hover:bg-slate-50/80 border-transparent text-slate-600'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard Analitik</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2.5 transition text-left cursor-pointer border ${
                activeTab === 'products'
                  ? 'bg-indigo-600 text-white border-transparent shadow-xs'
                  : 'bg-white hover:bg-slate-50/80 border-transparent text-slate-600'
              }`}
            >
              <Tv className="w-4 h-4" />
              <span>Katalog Proyektor</span>
            </button>

            <button
              onClick={() => setActiveTab('articles')}
              className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2.5 transition text-left cursor-pointer border ${
                activeTab === 'articles'
                  ? 'bg-indigo-600 text-white border-transparent shadow-xs'
                  : 'bg-white hover:bg-slate-50/80 border-transparent text-slate-600'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Artikel Blog & Tips</span>
            </button>

            <button
              onClick={() => setActiveTab('videos')}
              className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2.5 transition text-left cursor-pointer border ${
                activeTab === 'videos'
                  ? 'bg-indigo-600 text-white border-transparent shadow-xs'
                  : 'bg-white hover:bg-slate-50/80 border-transparent text-slate-600'
              }`}
            >
              <VideoIcon className="w-4 h-4" />
              <span>Video Deskripsi</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2.5 transition text-left relative cursor-pointer border ${
                activeTab === 'orders'
                  ? 'bg-indigo-600 text-white border-transparent shadow-xs'
                  : 'bg-white hover:bg-slate-50/80 border-transparent text-slate-600'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Transaksi Orders</span>
              {orders.filter(o => o.paymentStatus === 'PENDING').length > 0 && (
                <span className="absolute top-1/2 -translate-y-1/2 right-3 w-5 h-5 rounded-full bg-rose-500 border border-white text-white text-[9px] font-black flex items-center justify-center font-mono shadow-xs animate-pulse">
                  {orders.filter(o => o.paymentStatus === 'PENDING').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2.5 transition text-left cursor-pointer border ${
                activeTab === 'settings'
                  ? 'bg-indigo-600 text-white border-transparent shadow-xs'
                  : 'bg-white hover:bg-slate-50/80 border-transparent text-slate-600'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Profil Toko (Dynamic)</span>
            </button>

            <button
              onClick={() => {
                if (currentUser.role === 'super_admin') {
                  setActiveTab('staff');
                } else {
                  alert('Akses Ditolak: Hanya Super Admin yang dapat mengelola staf.');
                }
              }}
              className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2.5 transition text-left cursor-pointer border ${
                activeTab === 'staff'
                  ? 'bg-indigo-650 text-white border-transparent shadow-xs'
                  : 'bg-white hover:bg-slate-50/80 border-transparent text-slate-600'
              } ${currentUser.role !== 'super_admin' ? 'opacity-50' : ''}`}
            >
              <User className="w-4 h-4" />
              <span>Daftar User Staff</span>
              {currentUser.role !== 'super_admin' && <Lock className="w-3.5 h-3.5 text-slate-400 ml-auto shrink-0" />}
            </button>
          </div>

          <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl text-amber-900 space-y-1.5 shadow-3xs">
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>SISTEM CMS INSTANT</span>
            </div>
            <p className="text-[10px] leading-relaxed font-bold opacity-80">Seluruh operasi CRUD langsung disimpan secara real-time ke dalam database Firestore.</p>
          </div>
        </div>

        {/* Right Side Board panels contents */}
        <div className="lg:col-span-9">
          
          {/* --- TAB 0: SALES & INVENTORY DASHBOARD --- */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Dashboard Brief Info Banner */}
              <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="z-10 space-y-1">
                  <span className="text-[9px] bg-indigo-600 text-white px-2 py-0.5 rounded font-black font-mono uppercase tracking-wider">Live Insights</span>
                  <h2 className="text-xl font-extrabold tracking-tight">Ringkasan Niaga Focus Projector</h2>
                  <p className="text-xs text-slate-300 font-light max-w-md">Laporan performa transaksi belanja lunas, volume omset harian, dan ketersediaan stok fisik per merek.</p>
                </div>
                <button
                  onClick={loadData}
                  className="px-3.5 py-2 hover:bg-slate-800 bg-slate-950 text-white border border-slate-700 hover:border-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer z-10 select-none"
                  title="Muat ulang laporan data langsung"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sinkronkan Data
                </button>
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-650 rounded-full blur-3xl opacity-20 transform translate-x-10 translate-y--10 pointer-events-none"></div>
              </div>

              {/* Bento-grid Key Business Indicators */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Total Omset Lunas</span>
                    <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-black font-mono text-slate-800 tracking-tight">{formatIDR(totalRevenue)}</h3>
                    <p className="text-[10px] text-emerald-600 font-bold">✓ Dari status PAID</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Transaksi Sukses</span>
                    <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                      <Check className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-black font-mono text-slate-800 tracking-tight">{paidOrdersCount} Order</h3>
                    <p className="text-[10px] text-slate-450 font-medium">Dari {orders.length} total pengajuan</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Pelanggan Aktif</span>
                    <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                      <User className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-black font-mono text-slate-800 tracking-tight">{uniqueClientsCount} Jiwa</h3>
                    <p className="text-[10px] text-slate-455 font-medium">Tersebar di Jakarta & Jabodetabek</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Rasio Unit Catalog</span>
                    <div className="p-1.5 rounded-lg bg-slate-150 text-slate-800">
                      <Tv className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-black font-mono text-slate-800 tracking-tight">
                      {soldProductsCount} / {products.length}
                    </h3>
                    <p className="text-[10px] text-slate-405 font-bold">
                      {products.length > 0 ? Math.round((soldProductsCount / products.length) * 100) : 0}% Unit Terjual
                    </p>
                  </div>
                </div>

              </div>

              {/* Main Visualizer Area: Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Area Line Chart: Trend Graphic */}
                <div className="lg:col-span-7 bg-white p-5 rounded-3xl border border-slate-100 shadow-3xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Tren Grafik Penjualan</h3>
                      <p className="text-[10.5px] text-slate-400 font-light">Omset masuk lunas harian (7 hari kalender terakhir).</p>
                    </div>
                    <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-bold font-mono">IDR (Rupiah)</span>
                  </div>

                  {/* High Quality Interactive SVG Graphic Line chart */}
                  <div className="relative pt-2 pb-1 bg-slate-50/40 border border-slate-100 rounded-2xl flex flex-col justify-center">
                    <svg className="w-full h-44 overflow-visible" viewBox="0 0 500 200">
                      <defs>
                        <linearGradient id="salesChartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid lines */}
                      <line x1="40" y1="30" x2="460" y2="30" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3,3" />
                      <line x1="40" y1="72" x2="460" y2="72" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3,3" />
                      <line x1="40" y1="114" x2="460" y2="114" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3,3" />
                      <line x1="40" y1="155" x2="460" y2="155" stroke="#e2e8f0" strokeWidth="1.2" />

                      {/* Area Under Curve */}
                      {salesChartDetails.fillPoints && (
                        <path d={salesChartDetails.fillPoints} fill="url(#salesChartGrad)" />
                      )}

                      {/* Line Trend Stroke Path */}
                      {salesChartDetails.chartPoints && (
                        <path d={salesChartDetails.chartPoints} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      )}

                      {/* Render Interactive Circles & Labels */}
                      {salesChartDetails.chartData.map((pt, idx) => {
                        const isHovered = hoveredDataPoint === idx;
                        return (
                          <g key={idx}>
                            {/* Larger hidden circle for easier mouse hovering on targets */}
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="15"
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredDataPoint(idx)}
                              onMouseLeave={() => setHoveredDataPoint(null)}
                            />
                            
                            {/* Stylized visible bubble bullet */}
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isHovered ? "6" : "3.5"}
                              fill={isHovered ? "#ffffff" : "#4f46e5"}
                              stroke="#4f46e5"
                              strokeWidth={isHovered ? "3.5" : "1.5"}
                              className="pointer-events-none transition-all duration-150"
                            />

                            {/* Timeline bottom labels */}
                            <text
                              x={pt.x}
                              y="180"
                              textAnchor="middle"
                              className="text-[9px] fill-slate-400 font-bold font-mono"
                            >
                              {pt.dateLabel}
                            </text>
                          </g>
                        );
                      })}
                    </svg>

                    {/* Highly aesthetic hovering state content data box */}
                    {hoveredDataPoint !== null ? (
                      <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded-lg px-2.5 py-1 text-[10px] font-black shadow-md border border-slate-950 flex items-center gap-1.5">
                        <span className="text-indigo-400">{salesChartDetails.chartData[hoveredDataPoint].dateLabel}:</span>
                        <span>{formatIDR(salesChartDetails.chartData[hoveredDataPoint].amount)} Lunas</span>
                      </div>
                    ) : (
                      <p className="text-[9px] text-slate-400 italic text-center -mt-2">💡 Tips: Arahkan kursor / sentuh titik grafik untuk nilai omset lebih detil</p>
                    )}
                  </div>
                </div>

                {/* Right Area Brand Inventory Stock: Stock by Brand */}
                <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-slate-100 shadow-3xs space-y-4">
                  <div>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Ketersediaan Stok Per Merek</h3>
                    <p className="text-[10.5px] text-slate-400 font-light">Jumlah unit proyektor status Tersedia vs Terjual.</p>
                  </div>

                  {brandStockData.length === 0 ? (
                    <p className="text-xs text-slate-405 text-center py-10">Belum ada merek proyektor terdata di katalog.</p>
                  ) : (
                    <div className="space-y-3.5 max-h-[174px] overflow-y-auto pr-1">
                      {brandStockData.map((brand, bIdx) => {
                        const ratio = Math.round((brand.tersedia / brand.total) * 100);
                        return (
                          <div key={bIdx} className="space-y-1 font-sans text-xs">
                            <div className="flex justify-between items-center text-slate-700 font-bold">
                              <span className="text-slate-800 font-black">{brand.brandName}</span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {brand.tersedia} Tersedia / {brand.total} Total ({ratio}%)
                              </span>
                            </div>
                            
                            {/* Segmented stock progress bar */}
                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
                              <div 
                                className="h-full bg-emerald-500 transition-all rounded-full" 
                                style={{ width: `${ratio}%` }} 
                                title={`${brand.tersedia} Unit tersedia`}
                              ></div>
                              <div 
                                className="h-full bg-slate-350 transition-all" 
                                style={{ width: `${100 - ratio}%` }} 
                                title={`${brand.terjual} Unit terjual`}
                              ></div>
                            </div>

                            <p className="text-[9px] text-slate-400 text-right">Rentang harga: {formatIDR(brand.minPrice)} ~ {formatIDR(brand.maxPrice)}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

              {/* Mini Quick Actions: Recent orders ledger */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-3xs p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Penerimaan Pesanan Terbaru</h3>
                    <p className="text-[10.5px] text-slate-400 font-light">Daftar transaksi belanja konsumen paling baru yang terdaftar.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-indigo-600 hover:text-indigo-850 font-black flex items-center gap-1 cursor-pointer"
                  >
                    Seluruh Transaksi →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-slate-420 text-center py-6">Belum ada riwayat pesanan.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.slice(0, 3).map((o, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between text-xs gap-4">
                        <div className="space-y-0.5">
                          <p className="font-extrabold text-slate-800">{o.customerName} <span className="text-[10px] font-mono text-indigo-500 bg-indigo-50 px-1.5 py-0.2 rounded">#{o.id}</span></p>
                          <p className="text-[10px] text-slate-400">{o.items.map(item => `${item.productName} (${item.quantity}x)`).join(', ')}</p>
                        </div>
                        <div className="text-right flex items-center gap-3">
                          <span className="font-black font-mono text-slate-800">{formatIDR(o.totalAmount)}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-black font-mono rounded-full border ${
                            o.paymentStatus === 'PAID'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : 'bg-amber-50 border-amber-300 text-amber-800'
                          }`}>
                            {o.paymentStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* --- TAB 1: PRODUCTS TABLE PANEL --- */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Manajemen Katalog Proyektor</h2>
                  <p className="text-xs text-slate-400 font-light">Tambah, edit, dan hapus unit proyektor seken.</p>
                </div>
                <button
                  onClick={() => handleOpenCreateForm('product')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Tambah Unit
                </button>
              </div>

              {loading ? (
                <div className="py-20 flex items-center justify-center"><RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" /></div>
              ) : products.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-sm">Tidak ada produk. Silahkan tambahkan barang baru!</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                      <tr>
                        <th className="p-4 rounded-l-xl">Unit Proyektor</th>
                        <th className="p-4">Brand</th>
                        <th className="p-4">Harga / Kondisi</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 rounded-r-xl text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-bold text-slate-800 flex items-center gap-3">
                            <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-slate-200" />
                            <div>
                              <span className="block text-sm font-semibold text-slate-800">{p.name}</span>
                              <span className="text-[10px] text-slate-400 block font-mono font-light">{p.lumens} ANSI | {p.resolution}</span>
                            </div>
                          </td>
                          <td className="p-4 font-semibold text-slate-700">{p.brand}</td>
                          <td className="p-4">
                            <span className="font-mono font-bold text-slate-800 block text-xs">{formatIDR(p.price)}</span>
                            <span className="text-[10px] text-slate-400 font-light block">{p.condition}</span>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              p.status === 'Tersedia' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <div className="inline-flex gap-1.5">
                              <button
                                onClick={() => handleOpenEditForm('product', p)}
                                className="p-2 bg-slate-100 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                                title="Edit Unit"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              {currentUser.role === 'super_admin' ? (
                                <button
                                  onClick={() => handleDeleteItem('product', p.id)}
                                  className="p-2 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                                  title="Hapus Unit"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="p-2 bg-slate-50 text-slate-300 rounded-lg cursor-not-allowed opacity-55"
                                  title="Hanya Super Admin yang dapat menghapus"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* --- TAB 2: ARTICLES TABLE PANEL --- */}
          {activeTab === 'articles' && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Manajemen Artikel Edukasi</h2>
                  <p className="text-xs text-slate-400 font-light">Kelola artikel panduan & promo landing page.</p>
                </div>
                <button
                  onClick={() => handleOpenCreateForm('article')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Tulis Artikel
                </button>
              </div>

              {loading ? (
                <div className="py-20 flex items-center justify-center"><RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" /></div>
              ) : articles.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-sm">Tidak ada artikel. Silahkan publikasikan satu!</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {articles.map((art) => (
                    <div key={art.id} className="p-4 rounded-2xl border border-slate-100 flex gap-4 bg-white items-start hover:shadow-xs transition duration-200">
                      <img src={art.imageUrl} alt={art.title} className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200" />
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <span className="text-[10px] text-violet-600 uppercase tracking-wider font-semibold">{art.category}</span>
                        <h4 className="text-sm font-bold text-slate-800 truncate leading-tight">{art.title}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed font-light">{art.content}</p>
                        
                        <div className="pt-2 flex justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditForm('article', art)}
                            className="p-1 px-2.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold flex items-center gap-1 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" /> Edit
                          </button>
                          {currentUser.role === 'super_admin' ? (
                            <button
                              onClick={() => handleDeleteItem('article', art.id)}
                              className="p-1 px-2.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold flex items-center gap-1 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                          ) : (
                            <button
                              disabled
                              className="p-1 px-2.5 rounded bg-slate-50 text-slate-350 text-[10px] font-bold flex items-center gap-1 cursor-not-allowed opacity-55"
                              title="Hanya Super Admin yang dapat menghapus"
                            >
                              <Lock className="w-3 h-3 text-slate-400" /> Lock
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* --- TAB 3: VIDEOS TABLE PANEL --- */}
          {activeTab === 'videos' && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Manajemen Galeri Video</h2>
                  <p className="text-xs text-slate-400 font-light">Masukkan video review & demo YouTube.</p>
                </div>
                <button
                  onClick={() => handleOpenCreateForm('video')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Tambah Video
                </button>
              </div>

              {loading ? (
                <div className="py-20 flex items-center justify-center"><RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" /></div>
              ) : videos.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-sm">Tidak ada video.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videos.map((vid) => (
                    <div key={vid.id} className="p-4 rounded-2xl border border-slate-100 bg-white space-y-3">
                      <div className="aspect-video w-full rounded-xl bg-slate-100 overflow-hidden">
                        <iframe
                          src={vid.videoUrl}
                          title={vid.title}
                          className="w-full h-full"
                          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-slate-800">{vid.title}</h4>
                        <p className="text-xs text-slate-400 leading-tight line-clamp-2">{vid.description}</p>
                      </div>
                      <div className="flex justify-end gap-1.5 pt-2">
                        <button
                          onClick={() => handleOpenEditForm('video', vid)}
                          className="p-1 px-2.5 rounded bg-slate-105 text-slate-600 hover:bg-indigo-50 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3 h-3" /> Edit
                        </button>
                        {currentUser.role === 'super_admin' ? (
                          <button
                            onClick={() => handleDeleteItem('video', vid.id)}
                            className="p-1 px-2.5 rounded bg-slate-105 text-slate-600 hover:bg-rose-50 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Hapus
                          </button>
                        ) : (
                          <button
                            disabled
                            className="p-1 px-2.5 rounded bg-slate-50 text-slate-350 text-[10px] font-bold flex items-center gap-1 cursor-not-allowed opacity-55"
                            title="Hanya Super Admin"
                          >
                            <Lock className="w-3 h-3 text-slate-400" /> Lock
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* --- TAB 4: SHOP CONFIG SETTINGS --- */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-2">Profil & Informasi Kontak Toko</h2>
              <p className="text-xs text-slate-400 mb-6 font-light">Tampilan biodata, deskripsi tentang, alamat map, dan nomor kontak disinkronisasikan dinamis.</p>

              {loading ? (
                <div className="py-20 flex items-center justify-center"><RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" /></div>
              ) : (
                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Nama Toko Online</label>
                      <input
                        type="text"
                        required
                        disabled={currentUser.role !== 'super_admin'}
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium disabled:bg-slate-50 disabled:text-slate-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Kontak Telp / WhatsApp</label>
                      <input
                        type="text"
                        required
                        disabled={currentUser.role !== 'super_admin'}
                        value={shopPhone}
                        onChange={(e) => setShopPhone(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium font-mono disabled:bg-slate-50 disabled:text-slate-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Email Toko</label>
                      <input
                        type="email"
                        required
                        disabled={currentUser.role !== 'super_admin'}
                        value={shopEmail}
                        onChange={(e) => setShopEmail(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium disabled:bg-slate-50 disabled:text-slate-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Koordinat Peta (Latitude, Longitude)</label>
                      <input
                        type="text"
                        required
                        disabled={currentUser.role !== 'super_admin'}
                        value={shopCoordinates}
                        onChange={(e) => setShopCoordinates(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium font-mono disabled:bg-slate-50 disabled:text-slate-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Judul Tentang Toko (About Us Headline)</label>
                    <input
                      type="text"
                      required
                      disabled={currentUser.role !== 'super_admin'}
                      value={shopTitle}
                      onChange={(e) => setShopTitle(e.target.value)}
                      className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-semibold disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Deskripsi Panjang Tentang Kami</label>
                    <textarea
                      required
                      rows={6}
                      disabled={currentUser.role !== 'super_admin'}
                      value={shopContent}
                      onChange={(e) => setShopContent(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 text-slate-600 font-light leading-relaxed font-sans disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Alamat Fisik Workshop / Gudang</label>
                    <textarea
                      required
                      rows={2}
                      disabled={currentUser.role !== 'super_admin'}
                      value={shopAddress}
                      onChange={(e) => setShopAddress(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 text-slate-600 font-light leading-relaxed disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </div>

                  {/* Landing Screen Layout Customizer Block */}
                  <div className="pt-6 border-t border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-3 bg-indigo-650 rounded-sm" />
                      <h3 className="text-xs font-black uppercase text-indigo-700 tracking-wider">Visual Landing Page Customizer (Photo, Background, Header, Footer)</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Huruf Logo Header</label>
                        <input
                          type="text"
                          required
                          maxLength={5}
                          disabled={currentUser.role !== 'super_admin'}
                          value={headerLogoText}
                          onChange={(e) => setHeaderLogoText(e.target.value)}
                          className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-black disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                          placeholder="P"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Opsi Background Landing</label>
                        <select
                          disabled={currentUser.role !== 'super_admin'}
                          value={landingBgStyle}
                          onChange={(e) => setLandingBgStyle(e.target.value)}
                          className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium disabled:bg-slate-50 disabled:text-slate-500 bg-white cursor-pointer"
                        >
                          <option value="bg-slate-50/50">Slate Aura (Default Soft Gray)</option>
                          <option value="bg-zinc-150">Zinc Vintage (Light Ash)</option>
                          <option value="bg-amber-50/40">Amber Hearth (Soft Warm Cream)</option>
                          <option value="bg-emerald-50/20">Emerald Jade (Mint Soft Green)</option>
                          <option value="bg-rose-50/30">Rose Petal (Flirty Pink White)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">CSS Tailwind Class Custom</label>
                        <input
                          type="text"
                          disabled={currentUser.role !== 'super_admin'}
                          value={landingBgStyle}
                          onChange={(e) => setLandingBgStyle(e.target.value)}
                          className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-mono disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                          placeholder="bg-slate-50/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">URL Foto Toko / Landing Page (About Image)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          disabled={currentUser.role !== 'super_admin'}
                          value={heroPhotoUrl}
                          onChange={(e) => setHeroPhotoUrl(e.target.value)}
                          className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium font-mono disabled:bg-slate-50 disabled:text-slate-500"
                          placeholder="https://images.unsplash.com/photo-..."
                        />
                        {heroPhotoUrl && (
                          <button
                            type="button"
                            onClick={() => setHeroPhotoUrl('https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80')}
                            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 hover:text-slate-900 rounded-xl text-[10px] text-slate-600 font-bold uppercase transition"
                            title="Reset Foto default"
                          >
                            Reset Default
                          </button>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 font-medium">Link foto untuk gambar profile tentang kami di sebelah kiri teks profil.</p>
                      {heroPhotoUrl && (
                        <div className="mt-2.5 p-1.5 border border-slate-100 rounded-2xl bg-slate-50/80 inline-block">
                          <img src={heroPhotoUrl} alt="Preview Landing Image" className="h-16 w-16 rounded-lg object-cover" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Teks Deskripsi Footer</label>
                      <textarea
                        required
                        rows={2}
                        disabled={currentUser.role !== 'super_admin'}
                        value={footerText}
                        onChange={(e) => setFooterText(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 text-slate-600 font-light leading-relaxed disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                        placeholder="Deskripsi singkat di bagian bawah website..."
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Catatan Copyright Footer</label>
                      <input
                        type="text"
                        required
                        disabled={currentUser.role !== 'super_admin'}
                        value={footerCopyright}
                        onChange={(e) => setFooterCopyright(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                        placeholder="Copyright Focus Projector."
                      />
                    </div>

                    {/* Contact Box customizer */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Label Judul Kontak (Pembatas CS)</label>
                        <input
                          type="text"
                          required
                          disabled={currentUser.role !== 'super_admin'}
                          value={contactTitle}
                          onChange={(e) => setContactTitle(e.target.value)}
                          className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-black disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                          placeholder="Hubungi CS Online"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Label Sub-Judul Kontak (Nama Toko)</label>
                        <input
                          type="text"
                          required
                          disabled={currentUser.role !== 'super_admin'}
                          value={contactSubtitle}
                          onChange={(e) => setContactSubtitle(e.target.value)}
                          className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-black disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                          placeholder="Toko Focus Projector"
                        />
                      </div>
                    </div>

                    {/* About Badge Customizer */}
                    <div className="pt-6 border-t border-slate-100 space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-3 bg-indigo-650 rounded-sm" />
                        <h3 className="text-xs font-black uppercase text-indigo-700 tracking-wider">Badge Tentang Kami (About Banner Badge)</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Teks Badge Atas (e.g. ESTABLISHED SINCE 2018)</label>
                          <input
                            type="text"
                            required
                            disabled={currentUser.role !== 'super_admin'}
                            value={establishedText}
                            onChange={(e) => setEstablishedText(e.target.value)}
                            className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-bold disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                            placeholder="ESTABLISHED SINCE 2018"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Teks Badge Bawah (e.g. Focus Projector Lenteng Agung)</label>
                          <input
                            type="text"
                            required
                            disabled={currentUser.role !== 'super_admin'}
                            value={aboutBadgeText}
                            onChange={(e) => setAboutBadgeText(e.target.value)}
                            className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-bold disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                            placeholder="Focus Projector Lenteng Agung"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Layanan & Fitur CRUD Section */}
                    <div className="pt-6 border-t border-slate-100 space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-3 bg-violet-600 rounded-sm" />
                        <h3 className="text-xs font-black uppercase text-violet-700 tracking-wider">Blok Layanan & Fitur (Katalog Footer)</h3>
                      </div>
                      
                      <p className="text-[10px] text-slate-400 font-medium">Tambah, edit, atau hapus butir jasa / nilai plus toko Anda yang disajikan pada baris menu kaki (footer) website.</p>

                      <div className="space-y-2">
                        {shopServices.map((service, index) => (
                          <div key={index} className="flex gap-2 items-center bg-slate-50/50 p-2.5 rounded-xl border border-slate-150/60">
                            <input
                              type="text"
                              disabled={currentUser.role !== 'super_admin'}
                              value={service}
                              onChange={(e) => {
                                const copy = [...shopServices];
                                copy[index] = e.target.value;
                                setShopServices(copy);
                              }}
                              className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 font-medium disabled:opacity-70"
                              placeholder="Ketik nama layanan..."
                            />
                            {currentUser.role === 'super_admin' && (
                              <button
                                type="button"
                                onClick={() => {
                                  const copy = shopServices.filter((_, idx) => idx !== index);
                                  setShopServices(copy);
                                }}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50/50 rounded-lg transition shrink-0 cursor-pointer"
                                title="Hapus Layanan"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}

                        {shopServices.length === 0 && (
                          <div className="text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs font-medium">💡 Belum ada butir layanan terdaftar.</div>
                        )}
                      </div>

                      {currentUser.role === 'super_admin' && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newServiceText}
                            onChange={(e) => setNewServiceText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newServiceText.trim()) {
                                  setShopServices([...shopServices, newServiceText.trim()]);
                                  setNewServiceText('');
                                }
                              }
                            }}
                            placeholder="Ketik layanan baru (contoh: Sewa Tripod Proyektor)..."
                            className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newServiceText.trim()) {
                                setShopServices([...shopServices, newServiceText.trim()]);
                                setNewServiceText('');
                              }
                            }}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs shrink-0 cursor-pointer transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> Tambah Jasa
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    {currentUser.role === 'super_admin' ? (
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-750 text-white font-bold text-xs flex items-center gap-2 shadow-md cursor-pointer"
                      >
                        <Save className="w-4 h-4" /> Simpan Perubahan Profil
                      </button>
                    ) : (
                      <div className="flex items-center gap-2.5 text-amber-600 font-bold text-xs bg-amber-50 px-4 py-2.5 rounded-xl border border-amber-200">
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Akses Terbatas: Hanya akun Super Admin yang diizinkan memodifikasi profil detail toko.</span>
                      </div>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* --- TAB 5: TRANSAKSI ORDERS PANEL --- */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Transaksi Belanja Konsumen</h2>
                  <p className="text-xs text-slate-400 font-light">Validasi pembayaran multi payment, lakukan pembaruan status pengiriman.</p>
                </div>
                {orders.length > 0 && (
                  <button
                    onClick={exportDailyReportToCSV}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer select-none self-start sm:self-auto"
                    title="Ekspor laporan harian ke spreadsheet CSV"
                  >
                    <FileText className="w-4 h-4" /> EKSPOR LAPORAN CSV
                  </button>
                )}
              </div>

              {loading ? (
                <div className="py-20 flex items-center justify-center"><RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" /></div>
              ) : orders.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-sm">Belum ada transaksi pembelian masuk.</div>
              ) : (
                <div className="space-y-4">
                  {orders.map((o) => (
                    <div key={o.id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 flex flex-col space-y-4 shadow-3xs hover:bg-white transition duration-200">
                      
                      {/* Order general bar header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-3">
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-indigo-600 font-bold font-mono tracking-wide">ID ORDER: {o.id}</span>
                          <h4 className="text-sm font-bold text-slate-800">{o.customerName} - <span className="font-mono font-medium text-slate-500">{o.customerPhone}</span></h4>
                          <p className="text-[11px] text-slate-500 font-light flex items-center gap-1"><span className="font-semibold uppercase text-[10px]">Alamat:</span> {o.customerAddress}</p>
                        </div>
                        
                        <div className="text-right flex items-center gap-2">
                          <span className="text-base font-black font-mono text-slate-800 tracking-tight block">
                            {formatIDR(o.totalAmount)}
                          </span>
                          <button
                            onClick={() => handleDeleteOrder(o.id)}
                            className="p-1 px-2.5 rounded bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white font-bold text-[10px] cursor-pointer inline-flex items-center gap-1 transition"
                            title="Hapus Order"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </div>
                      </div>

                      {/* Purchased content listings with columns of items */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-6 space-y-1.5">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Item Dipesan</span>
                          <div className="space-y-1">
                            {o.items.map((item, id) => (
                              <div key={id} className="text-xs text-slate-600 flex items-center justify-between font-light">
                                <span>• {item.productName} ({item.quantity}x)</span>
                                <span className="font-mono text-[11px] text-slate-400">{formatIDR(item.price * item.quantity)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Order status controls */}
                        <div className="md:col-span-3 space-y-1.5">
                          <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Pembayaran ({o.paymentMethod})</label>
                          <select
                            value={o.paymentStatus}
                            onChange={(e) => handleChangeOrderStatus(o.id, e.target.value, o.orderStatus)}
                            className={`w-full py-1.5 px-2.5 text-xs font-bold rounded-xl border focus:outline-none ${
                              o.paymentStatus === 'PAID' 
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
                                : 'bg-amber-50 border-amber-300 text-amber-800'
                            }`}
                          >
                            <option value="PENDING" className="font-medium">BELUM LUNAS (PENDING)</option>
                            <option value="PAID" className="font-medium">LUNAS (PAID)</option>
                            <option value="CANCELLED" className="font-medium">DIBATALKAN</option>
                          </select>
                        </div>

                        <div className="md:col-span-3 space-y-1.5">
                          <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Status Pengiriman</label>
                          <select
                            value={o.orderStatus}
                            onChange={(e) => handleChangeOrderStatus(o.id, o.paymentStatus, e.target.value)}
                            className="w-full py-1.5 px-2.5 text-xs font-bold rounded-xl border bg-white border-slate-200 focus:outline-none"
                          >
                            <option value="DIPROSES">SEDANG DIPROSES</option>
                            <option value="DIKIRIM">TELAH DIKIRIM (EXPEDISI)</option>
                            <option value="SELESAI">SELESAI (TIBA)</option>
                          </select>
                        </div>
                      </div>

                      {/* Print Invoice & WhatsApp Notify control bar */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-200/40 mt-1">
                        <span className="text-[10px] text-indigo-500 font-black tracking-wide uppercase">⚡ Billing System Intuitif</span>
                        
                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => generateInvoicePDF(o, settings)}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 hover:border-slate-800 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-[10px] flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer select-none grow sm:grow-0"
                            title="Unduh and cetak nota PDF resmi"
                          >
                            <Printer className="w-3.5 h-3.5" /> CETAK NOTA PDF
                          </button>

                          <button
                            onClick={() => {
                              const cleanPhone = o.customerPhone.replace(/[^0-9]/g, '');
                              const msg = getWhatsAppInvoiceMessage(o, settings);
                              window.open(`https://api.whatsapp.com/send?phone=${cleanPhone}&text=${msg}`, '_blank');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm cursor-pointer select-none grow sm:grow-0"
                            title="Kirim format nota ke WhatsApp pelanggan"
                          >
                            <Send className="w-3.5 h-3.5" /> KIRIM NOTA WA
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* --- TAB 6: USER STAFF PANEL --- */}
          {activeTab === 'staff' && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Daftar Akun User Staff</h2>
                  <p className="text-xs text-slate-400 font-light font-sans">Tambah, ubah, dan atur hak akses privilege operator atau super admin secara dinamis.</p>
                </div>
                {currentUser.role === 'super_admin' && (
                  <button
                    onClick={() => handleOpenCreateForm('staff')}
                    className="px-4 py-2.5 rounded-xl bg-indigo-650 hover:bg-slate-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Tambah Staff
                  </button>
                )}
              </div>

              {loading ? (
                <div className="py-20 flex items-center justify-center"><RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" /></div>
              ) : staffList.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-xs font-light">Tidak ada data staf dalam sistem.</div>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-xs text-left text-slate-500 border-collapse">
                    <thead className="text-[10px] uppercase text-slate-400 font-bold bg-slate-50 border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-3">Nama Lengkap</th>
                        <th className="px-5 py-3">Alamat Email Login</th>
                        <th className="px-5 py-3">Privilege Role</th>
                        <th className="px-5 py-3">Password Terenkripsi</th>
                        <th className="px-5 py-3 text-right">Aksi Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 bg-white">
                      {staffList.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50/60 transition duration-150">
                          <td className="px-5 py-4 font-bold text-slate-800">{s.name}</td>
                          <td className="px-5 py-4 font-mono font-medium text-slate-600">{s.email}</td>
                          <td className="px-5 py-4">
                            {s.role === 'super_admin' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-50 border border-rose-150 text-rose-700">
                                <Shield className="w-3 h-3 text-rose-500" />
                                Super Admin
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 border border-emerald-150 text-emerald-700">
                                <User className="w-3 h-3 text-emerald-500" />
                                Operator
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 font-mono text-xs">
                            <div className="flex items-center gap-2">
                              <span>
                                {revealPasswordId === s.id ? s.password : '••••••••'}
                              </span>
                              <button
                                onClick={() => setRevealPasswordId(revealPasswordId === s.id ? null : s.id)}
                                className="text-slate-400 hover:text-slate-650 cursor-pointer"
                                title={revealPasswordId === s.id ? "Sembunyikan password" : "Lihat password"}
                              >
                                {revealPasswordId === s.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditForm('staff', s)}
                                className="p-1 px-2 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 font-bold flex items-center gap-1 text-[10px] cursor-pointer"
                              >
                                <Edit2 className="w-3 h-3" /> Edit
                              </button>
                              
                              {s.id === currentUser.id ? (
                                <button
                                  disabled
                                  className="p-1 px-2 rounded-lg bg-slate-50 text-slate-300 font-bold flex items-center gap-1 text-[10px] cursor-not-allowed opacity-50"
                                  title="Anda tidak bisa menghapus akun sendiri"
                                >
                                  <Trash2 className="w-3 h-3" /> Lock
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleDeleteItem('staff', s.id)}
                                  className="p-1 px-2 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-bold flex items-center gap-1 text-[10px] cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" /> Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* --- FORM UPDATE POPUP MODAL (Products, Articles, Videos) --- */}
      {isFormOpen && editingType && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setIsFormOpen(false)} />

          <div className="relative bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl z-10 border border-slate-100 flex flex-col p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold font-display text-slate-800">
                {selectedItemId ? 'Edit' : 'Tambah'} {editingType === 'product' && 'Katalog Proyektor'} {editingType === 'article' && 'Artikel Blog'} {editingType === 'video' && 'Video Review'} {editingType === 'staff' && 'User Staff'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 text-xs">
              
              {/* Product Edit inputs */}
              {editingType === 'product' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Nama Model Proyektor</label>
                      <input
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium"
                        placeholder="Contoh: Epson EB-X400 3LCD Tech"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Brand</label>
                      <select
                        value={prodBrand}
                        onChange={(e) => setProdBrand(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium"
                      >
                        <option value="Epson">Epson</option>
                        <option value="BenQ">BenQ</option>
                        <option value="Optoma">Optoma</option>
                        <option value="Panasonic">Panasonic</option>
                        <option value="ViewSonic">ViewSonic</option>
                        <option value="Sony">Sony</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Harga Penjualan (IDR)</label>
                      <input
                        type="number"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Kecerahan (ANSI Lumens)</label>
                      <input
                        type="number"
                        required
                        value={prodLumens}
                        onChange={(e) => setProdLumens(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Resolusi Default</label>
                      <input
                        type="text"
                        required
                        value={prodResolution}
                        onChange={(e) => setProdResolution(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium"
                        placeholder="Contoh: Full HD 1080p, XGA"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Kondisi & Jam Lampu</label>
                      <input
                        type="text"
                        required
                        value={prodCondition}
                        onChange={(e) => setProdCondition(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium"
                        placeholder="Contoh: Sangat Baik (Jam Lampu 120 Jam)"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Gaya Icon Lucide</label>
                      <select
                        value={prodIconName}
                        onChange={(e) => setProdIconName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-mono"
                      >
                        <option value="Tv">Tv (Televisi)</option>
                        <option value="Video">Video (Kamera)</option>
                        <option value="Laptop">Laptop</option>
                        <option value="Monitor">Monitor</option>
                        <option value="Sparkles">Sparkles (Glow)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Status Stock</label>
                      <select
                        value={prodStatus}
                        onChange={(e) => setProdStatus(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-semibold text-slate-800"
                      >
                        <option value="Tersedia">Tersedia</option>
                        <option value="Terjual">Terjual</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-150">
                    <label className="text-[10px] font-bold uppercase text-slate-500 block tracking-wider">Photo Proyektor</label>
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                      {prodImageUrl && (
                        <img 
                          src={prodImageUrl} 
                          alt="Preview" 
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-xs shrink-0 bg-white"
                        />
                      )}
                      <div className="flex-1 w-full space-y-1.5">
                        <input
                          type="text"
                          required
                          value={prodImageUrl}
                          onChange={(e) => setProdImageUrl(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-250 font-mono text-xs bg-white"
                          placeholder="Atau tempel URL gambar (https://...)"
                        />
                        <div className="flex items-center gap-2">
                          <label className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-lg font-black text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1 shadow-sm">
                            <Upload className="w-3 h-3" />
                            Browse File Gambar
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProductImageFileChange}
                              className="hidden"
                            />
                          </label>
                          {prodImageUrl.startsWith('data:image') && (
                            <span className="text-[9px] text-emerald-600 font-bold font-mono">✓ File Diupload (Base64)</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Deskripsi Spesifikasi Unit</label>
                    <textarea
                      required
                      rows={4}
                      value={prodDescription}
                      onChange={(e) => setProdDescription(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg border-slate-250"
                      placeholder="Uraikan kelengkapan unit seperti remote, kabel, tas, goresan kosmetik, port HDMI dsb."
                    />
                  </div>
                </div>
              )}

              {/* Article Edit inputs */}
              {editingType === 'article' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Judul Artikel</label>
                      <input
                        type="text"
                        required
                        value={artTitle}
                        onChange={(e) => setArtTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250"
                        placeholder="Tips merawat proyektor"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Kategori</label>
                      <input
                        type="text"
                        required
                        value={artCategory}
                        onChange={(e) => setArtCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250"
                        placeholder="Panduan / Edukasi / Promo"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-150">
                    <label className="text-[10px] font-bold uppercase text-slate-500 block tracking-wider">Banner Image Artikel</label>
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                      {artImageUrl && (
                        <img 
                          src={artImageUrl} 
                          alt="Preview" 
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-xs shrink-0 bg-white"
                        />
                      )}
                      <div className="flex-1 w-full space-y-1.5">
                        <input
                          type="text"
                          required
                          value={artImageUrl}
                          onChange={(e) => setArtImageUrl(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-250 font-mono text-xs bg-white"
                          placeholder="Atau tempel URL gambar (https://...)"
                        />
                        <div className="flex items-center gap-2">
                          <label className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-lg font-black text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1 shadow-sm">
                            <Upload className="w-3 h-3" />
                            Browse File Gambar
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleArticleImageFileChange}
                              className="hidden"
                            />
                          </label>
                          {artImageUrl.startsWith('data:image') && (
                            <span className="text-[9px] text-emerald-600 font-bold font-mono">✓ File Diupload (Base64)</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Konten Isi Artikel (Support markdown/baris baru)</label>
                    <textarea
                      required
                      rows={8}
                      value={artContent}
                      onChange={(e) => setArtContent(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg border-slate-250 font-sans"
                      placeholder="Tulis artikel lengkap di sini."
                    />
                  </div>
                </div>
              )}

              {/* Video Edit inputs */}
              {editingType === 'video' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Judul Video Review</label>
                    <input
                      type="text"
                      required
                      value={vidTitle}
                      onChange={(e) => setVidTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-250"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">YouTube Embedded Embed URL Link</label>
                    <input
                      type="url"
                      required
                      value={vidUrl}
                      onChange={(e) => setVidUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-250 font-mono"
                      placeholder="https://www.youtube.com/embed/..."
                    />
                    <span className="text-[9px] text-slate-400">Penting: Link harus mengandung kata "embed", contoh: <strong>https://www.youtube.com/embed/dQw4w9WgXcQ</strong></span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Deskripsi Singkat Video</label>
                    <textarea
                      required
                      rows={3}
                      value={vidDescription}
                      onChange={(e) => setVidDescription(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg border-slate-250"
                    />
                  </div>
                </div>
              )}

              {/* Staff Edit inputs */}
              {editingType === 'staff' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium"
                      placeholder="Nama Lengkap Staf"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Email Login</label>
                      <input
                        type="email"
                        required
                        value={staffEmailInput}
                        onChange={(e) => setStaffEmailInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-medium font-mono"
                        placeholder="staf@email.com"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Privilege Role</label>
                      <select
                        value={staffRole}
                        onChange={(e) => setStaffRole(e.target.value as 'super_admin' | 'operator')}
                        className="w-full px-3 py-2 rounded-lg border border-slate-250 font-semibold text-slate-800"
                      >
                        <option value="operator">Operator (Akses Terbatas)</option>
                        <option value="super_admin">Super Admin (Akses Penuh)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Password Akun</label>
                    <input
                      type="text"
                      required
                      value={staffPasswordInput}
                      onChange={(e) => setStaffPasswordInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-250 font-mono"
                      placeholder="Masukkan Password"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2 hover:bg-slate-100 rounded-xl font-bold font-sans text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold shadow-md cursor-pointer"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Data'}
                </button>
              </div>

            </form>

          </div>

        </div>
      )}

      {/* SUCCESS PAYMENT VERIFICATION WORKFLOW POPUP MODAL */}
      {selectedPaidOrderForNotify && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white max-w-lg w-full rounded-2xl border border-slate-200 shadow-xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider font-sans">Sinyal Bayar Lunas Terdeteksi</h3>
              </div>
              <button 
                onClick={() => setSelectedPaidOrderForNotify(null)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-705 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-sans text-xs space-y-2">
                <p className="font-extrabold text-[12px] text-emerald-800-solid uppercase">🎉 Transaksi {formatIDR(selectedPaidOrderForNotify.totalAmount)} Lunas!</p>
                <p className="font-light leading-relaxed">Nota proforma resmi berbentuk file PDF telah secara otomatis diunduh pada mesin perangkat staf Anda. Silakan kirimkan notifikasi info rincian invoice lunas ini ke WhatsApp pelanggan:</p>
                <div className="pt-1.5 flex flex-col font-mono text-[10px] font-bold text-emerald-900">
                  <span>Nama   : {selectedPaidOrderForNotify.customerName}</span>
                  <span>No. HP : {selectedPaidOrderForNotify.customerPhone}</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Format Pesan Notifikasi (Otomatis):</label>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] text-slate-600 font-mono max-h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all" title="Klik untuk menyalin teks rincian">
                  {decodeURIComponent(getWhatsAppInvoiceMessage(selectedPaidOrderForNotify, settings))}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => generateInvoicePDF(selectedPaidOrderForNotify, settings)}
                className="px-4 py-2 hover:bg-slate-50 bg-white text-slate-700 border border-slate-250 rounded-xl font-bold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer grow sm:grow-0"
              >
                <Printer className="w-3.5 h-3.5" /> CETAK NOTA PDF
              </button>

              <button
                type="button"
                onClick={() => {
                  const cleanPhone = selectedPaidOrderForNotify.customerPhone.replace(/[^0-9]/g, '');
                  const msg = getWhatsAppInvoiceMessage(selectedPaidOrderForNotify, settings);
                  window.open(`https://api.whatsapp.com/send?phone=${cleanPhone}&text=${msg}`, '_blank');
                  setSelectedPaidOrderForNotify(null);
                }}
                className="px-5 py-2 hover:bg-emerald-750 bg-emerald-600 text-white rounded-xl font-extrabold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm cursor-pointer grow text-center uppercase"
              >
                <Send className="w-3.5 h-3.5" /> KIRIM NOTA KE WHATSAPP
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}

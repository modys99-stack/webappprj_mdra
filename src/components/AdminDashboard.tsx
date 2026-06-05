import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, Edit2, Trash2, Save, FileText, Video as VideoIcon, 
  Settings, ShoppingCart, Tv, Clipboard, Check, RefreshCw, X, AlertTriangle 
} from 'lucide-react';
import { Product, Article, Video, ShopSettings, Order } from '../types';
import { 
  fetchProducts, addProduct, modifyProduct, removeProduct,
  fetchArticles, addArticle, modifyArticle, removeArticle,
  fetchVideos, addVideo, modifyVideo, removeVideo,
  fetchShopSettings, updateShopSettings,
  fetchAllOrders, updateOrderStatus, deleteOrder 
} from '../lib/dbHelper';

interface AdminDashboardProps {
  onClose: () => void;
  adminEmail: string;
}

export default function AdminDashboard({ onClose, adminEmail }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'articles' | 'videos' | 'settings' | 'orders'>('products');
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // States for lists
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  // States for forms / modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingType, setEditingType] = useState<'product' | 'article' | 'video' | null>(null);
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

  // Fetch all categories dynamically
  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products') {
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
      } else if (activeTab === 'orders') {
        const data = await fetchAllOrders();
        setOrders(data);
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
  const handleOpenCreateForm = (type: 'product' | 'article' | 'video') => {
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
    }
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (type: 'product' | 'article' | 'video', item: any) => {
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
    }
    setIsFormOpen(true);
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

  const handleDeleteItem = async (type: 'product' | 'article' | 'video', id: string) => {
    if (!confirm('Apakah anda yakin ingin menghapus item ini? Tindakan tidak bisa dibatalkan.')) return;
    setLoading(true);
    try {
      if (type === 'product') {
        await removeProduct(id);
      } else if (type === 'article') {
        await removeArticle(id);
      } else if (type === 'video') {
        await removeVideo(id);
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
        coordinates: shopCoordinates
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
      await updateOrderStatus(orderId, pStatus, oStatus);
      showNotification(`Order ${orderId} sukses diperbarui!`);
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

  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Header bar */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-xl border-2 border-slate-950 shadow-[4px_4px_0px_#000]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-650 animate-pulse" />
            <span className="text-xs font-black text-indigo-700 tracking-wider uppercase font-mono">Content Management System</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">RUANG SUPER ADMIN</h1>
          <p className="text-xs text-slate-500 font-bold">Login Aktif: <span className="font-extrabold text-slate-900 font-mono">{adminEmail}</span></p>
        </div>
        
        <button
          onClick={onClose}
          className="px-5 py-3 bg-white border-2 border-slate-950 text-slate-950 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 hover:bg-slate-50 shadow-[3px_3px_0px_#000] active:translate-y-0.5 cursor-pointer"
        >
          <X className="w-4 h-4 font-black" /> KELUAR DASHBOARD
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
          <div className="bg-white p-4 rounded-xl border-2 border-slate-950 shadow-[4px_4px_0px_#000] flex flex-col space-y-1.5">
            <span className="text-[10px] font-black text-slate-950 uppercase tracking-wider mb-2 px-2 block">Daftar Menu Data</span>
            
            <button
              onClick={() => setActiveTab('products')}
              className={`p-3 rounded-xl font-black text-xs flex items-center gap-2.5 transition text-left cursor-pointer border-2 ${
                activeTab === 'products'
                  ? 'bg-indigo-650 text-white border-slate-950 shadow-[2px_2px_0px_#000]'
                  : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
              }`}
            >
              <Tv className="w-4 h-4" />
              <span>Katalog Proyektor</span>
            </button>

            <button
              onClick={() => setActiveTab('articles')}
              className={`p-3 rounded-xl font-black text-xs flex items-center gap-2.5 transition text-left cursor-pointer border-2 ${
                activeTab === 'articles'
                  ? 'bg-indigo-650 text-white border-slate-950 shadow-[2px_2px_0px_#000]'
                  : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Artikel Blog & Tips</span>
            </button>

            <button
              onClick={() => setActiveTab('videos')}
              className={`p-3 rounded-xl font-black text-xs flex items-center gap-2.5 transition text-left cursor-pointer border-2 ${
                activeTab === 'videos'
                  ? 'bg-indigo-650 text-white border-slate-950 shadow-[2px_2px_0px_#000]'
                  : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
              }`}
            >
              <VideoIcon className="w-4 h-4" />
              <span>Video Deskripsi</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`p-3 rounded-xl font-black text-xs flex items-center gap-2.5 transition text-left relative cursor-pointer border-2 ${
                activeTab === 'orders'
                  ? 'bg-indigo-650 text-white border-slate-950 shadow-[2px_2px_0px_#000]'
                  : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Transaksi Orders</span>
              {orders.filter(o => o.paymentStatus === 'PENDING').length > 0 && (
                <span className="absolute top-1/2 -translate-y-1/2 right-3 w-5 h-5 rounded-full bg-rose-500 border border-slate-950 text-white text-[9px] font-black flex items-center justify-center font-mono">
                  {orders.filter(o => o.paymentStatus === 'PENDING').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`p-3 rounded-xl font-black text-xs flex items-center gap-2.5 transition text-left cursor-pointer border-2 ${
                activeTab === 'settings'
                  ? 'bg-indigo-650 text-white border-slate-950 shadow-[2px_2px_0px_#000]'
                  : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Profil Toko (Dynamic)</span>
            </button>
          </div>

          <div className="bg-amber-100 p-4 rounded-xl border-2 border-slate-950 shadow-[3px_3px_0px_#000] text-amber-950 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-black">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>SISTEM CMS INSTANT</span>
            </div>
            <p className="text-[10px] leading-relaxed font-bold">Seluruh operasi CRUD langsung disimpan secara real-time ke dalam database Firestore.</p>
          </div>
        </div>

        {/* Right Side Board panels contents */}
        <div className="lg:col-span-9">
          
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
                              <button
                                onClick={() => handleDeleteItem('product', p.id)}
                                className="p-2 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Unit"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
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
                          <button
                            onClick={() => handleDeleteItem('article', art.id)}
                            className="p-1 px-2.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold flex items-center gap-1 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Hapus
                          </button>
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
                        <button
                          onClick={() => handleDeleteItem('video', vid.id)}
                          className="p-1 px-2.5 rounded bg-slate-105 text-slate-600 hover:bg-rose-50 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Hapus
                        </button>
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
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Kontak Telp / WhatsApp</label>
                      <input
                        type="text"
                        required
                        value={shopPhone}
                        onChange={(e) => setShopPhone(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Email Toko</label>
                      <input
                        type="email"
                        required
                        value={shopEmail}
                        onChange={(e) => setShopEmail(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Koordinat Peta (Latitude, Longitude)</label>
                      <input
                        type="text"
                        required
                        value={shopCoordinates}
                        onChange={(e) => setShopCoordinates(e.target.value)}
                        className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-medium font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Judul Tentang Toko (About Us Headline)</label>
                    <input
                      type="text"
                      required
                      value={shopTitle}
                      onChange={(e) => setShopTitle(e.target.value)}
                      className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Deskripsi Panjang Tentang Kami</label>
                    <textarea
                      required
                      rows={6}
                      value={shopContent}
                      onChange={(e) => setShopContent(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 text-slate-600 font-light leading-relaxed font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Alamat Fisik Workshop / Gudang</label>
                    <textarea
                      required
                      rows={2}
                      value={shopAddress}
                      onChange={(e) => setShopAddress(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 text-slate-600 font-light leading-relaxed"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-750 text-white font-bold text-xs flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      <Save className="w-4 h-4" /> Simpan Perubahan Profil
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* --- TAB 5: TRANSAKSI ORDERS PANEL --- */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Transaksi Belanja Konsumen</h2>
                <p className="text-xs text-slate-400 font-light">Validasi pembayaran multi payment, lakukan pembaruan status pengiriman.</p>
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

                    </div>
                  ))}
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
                {selectedItemId ? 'Edit' : 'Tambah'} {editingType === 'product' && 'Katalog Proyektor'} {editingType === 'article' && 'Artikel Blog'} {editingType === 'video' && 'Video Review'}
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

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">URL Photo Proyektor</label>
                    <input
                      type="url"
                      required
                      value={prodImageUrl}
                      onChange={(e) => setProdImageUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-250 font-mono"
                      placeholder="https://images.unsplash.com/..."
                    />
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

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">URL Banner Image</label>
                    <input
                      type="url"
                      required
                      value={artImageUrl}
                      onChange={(e) => setArtImageUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-250 font-mono"
                      placeholder="https://..."
                    />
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

    </div>
  );
}

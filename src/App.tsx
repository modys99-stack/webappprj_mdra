import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tv, Menu, X, ShoppingCart, User, LogOut, LogIn, Sparkles, Filter, 
  HelpCircle, Eye, Search, Heart, Share2, CornerDownRight 
} from 'lucide-react';

// Import Firebase Auth wrappers
import { auth, signInWithGoogle, logOut, testFirestoreConnection } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

// Import Types
import { Product, Article, Video, ShopSettings, CartItem, StaffUser } from './types';

// Import Helper APIs
import { 
  seedDatabaseIfEmpty, 
  fetchProducts, 
  fetchArticles, 
  fetchVideos, 
  fetchShopSettings,
  authenticateStaff
} from './lib/dbHelper';

// Import Sub-components
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AdminDashboard from './components/AdminDashboard';
import AboutSection from './components/AboutSection';
import VideosSection from './components/VideosSection';
import MapSection from './components/MapSection';

export default function App() {
  // State managers for database
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [shopSettings, setShopSettings] = useState<ShopSettings | null>(null);

  // Loading indicator states
  const [sysLoading, setSysLoading] = useState(true);

  // Interaction UI states
  const [activeScreen, setActiveScreen] = useState<'landing' | 'admin'>('landing');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('Semua');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cart Management
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Auth & Session States
  const [currStaffUser, setCurrStaffUser] = useState<StaffUser | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Initialize Connection and seed database
  useEffect(() => {
    async function initializeSystem() {
      try {
        await testFirestoreConnection();
        await seedDatabaseIfEmpty();
        const p = await fetchProducts();
        const a = await fetchArticles();
        const v = await fetchVideos();
        const s = await fetchShopSettings();
        setProducts(p);
        setArticles(a);
        setVideos(v);
        setShopSettings(s);
      } catch (err) {
        console.error('Initialization error:', err);
      } finally {
        setSysLoading(false);
      }
    }
    initializeSystem();
  }, [activeScreen]);

  // Restore local session on mount
  useEffect(() => {
    const saved = localStorage.getItem('focus_staff_session');
    if (saved) {
      try {
        setCurrStaffUser(JSON.parse(saved));
      } catch (err) {
        console.error('Error recovering staff session', err);
      }
    }
  }, []);

  // Sync products list when landing is re-rendered (such as after admin commits update)
  const refreshLandingData = async () => {
    setSysLoading(true);
    try {
      const p = await fetchProducts();
      const a = await fetchArticles();
      const v = await fetchVideos();
      const s = await fetchShopSettings();
      setProducts(p);
      setArticles(a);
      setVideos(v);
      setShopSettings(s);
    } catch (e) {
      console.error(e);
    } finally {
      setSysLoading(false);
    }
  };

  // Cart operations
  const handleAddToCart = (product: Product) => {
    setCartItems((prevItems) => {
      const exists = prevItems.find((item) => item.product.id === product.id);
      if (exists) {
        return prevItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Authed login handlers
  const handleStaffLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const authenticatedUser = await authenticateStaff(loginEmail, loginPassword);
      if (authenticatedUser) {
        setCurrStaffUser(authenticatedUser);
        localStorage.setItem('focus_staff_session', JSON.stringify(authenticatedUser));
        setIsLoginModalOpen(false);
        setActiveScreen('admin');
        setLoginEmail('');
        setLoginPassword('');
      } else {
        setLoginError('Email atau Password tidak terdaftar sebagai staf aktif.');
      }
    } catch (err) {
      console.error('Authentication Error:', err);
      setLoginError('Error saat menghubungi sistem basis data.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = () => {
    setCurrStaffUser(null);
    localStorage.removeItem('focus_staff_session');
    setActiveScreen('landing');
    setMobileMenuOpen(false);
  };

  // Safe rendering values if settings is still bootstrapping
  const activeSettings: ShopSettings = {
    id: shopSettings?.id || 'profile',
    shopName: shopSettings?.shopName || 'Focus Projector Lenteng Agung',
    aboutTitle: shopSettings?.aboutTitle || 'Toko Proyektor Seken Berkualitas, Bergaransi & Terpercaya',
    aboutContent: shopSettings?.aboutContent || 'Berdiri kokoh sejak tahun 2018 di Jakarta Selatan, Focus Projector berkomitmen penuh untuk menghadirkan proyektor seken kualitas pilihan terbaik bagi keperluan kantor, sekolah, tempat hiburan kafe, hingga bioskop keluarga di rumah.',
    address: shopSettings?.address || 'Jl. Raya Lenteng Agung No.45, Jagakarsa, Jakarta Selatan',
    phone: shopSettings?.phone || '+6281234567890',
    email: shopSettings?.email || 'info@focusprojector.com',
    coordinates: shopSettings?.coordinates || '-6.3245, 106.8322',
    landingBgStyle: shopSettings?.landingBgStyle || 'bg-slate-50',
    heroPhotoUrl: shopSettings?.heroPhotoUrl || 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80',
    headerLogoText: shopSettings?.headerLogoText || 'P',
    footerText: shopSettings?.footerText || 'Bengkel & Gudang kerja proyektor seken No.1 di Lenteng Agung, Jakarta Selatan. Terlengkap, teruji 30 parameter QC & real garansi.',
    footerCopyright: shopSettings?.footerCopyright || 'Focus Projector. Hak Cipta Dilindungi Undang-Undang.',
    services: shopSettings?.services || [
      'Sewa Proyektor Jabodetabek',
      'Ganti Lampu & Regenerasi Chip',
      'Servis Mainboard Cepat & Bergaransi',
      'Konsultasi Throw Ratio Ruang Aula'
    ],
    contactTitle: shopSettings?.contactTitle || 'Hubungi CS Online',
    contactSubtitle: shopSettings?.contactSubtitle || 'Toko Focus Projector',
    establishedText: shopSettings?.establishedText || 'ESTABLISHED SINCE 2018',
    aboutBadgeText: shopSettings?.aboutBadgeText || 'Focus Projector Lenteng Agung'
  };

  // Brand aggregations for filter bar
  const brandsList = ['Semua', ...Array.from(new Set(products.map((p) => p.brand)))];

  // Filtering products
  const filteredProducts = products.filter((p) => {
    const matchesBrand = selectedBrandFilter === 'Semua' || p.brand === selectedBrandFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.brand.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesBrand && matchesSearch;
  });

  const cartTotalQty = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // HTML ids constraints: items have specific interactive containers
  return (
    <div className={`min-h-screen flex flex-col font-sans text-neutral-800 ${activeSettings.landingBgStyle || 'bg-slate-50/50'}`} id="main-application-panel">
      
      {/* Dynamic Navigation Header bar */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-xs" id="primary-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Store brand launcher branding */}
            <div className="flex items-center gap-2.5 cursor-pointer select-none" onClick={() => { setActiveScreen('landing'); window.scrollTo(0, 0); }}>
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-xl shadow-xs">
                {activeSettings.headerLogoText || 'P'}
              </div>
              <span className="font-black text-xl sm:text-2xl tracking-tighter text-slate-950 uppercase">
                PROYEKSI<span className="text-indigo-600 text-[10px] sm:text-xs align-top ml-0.5 font-bold">™</span>
              </span>
            </div>

            {/* Desktop Center Links */}
            {activeScreen === 'landing' && (
              <div className="hidden md:flex gap-8 text-slate-800 font-extrabold text-xs tracking-widest uppercase">
                <a href="#" className="hover:text-indigo-600 text-indigo-600 transition">Home</a>
                <a href="#katalog" className="hover:text-indigo-600 transition">Katalog</a>
                <a href="#tentang" className="hover:text-indigo-600 transition">Tentang</a>
                <a href="#galeri" className="hover:text-indigo-600 transition">Galeri</a>
                <a href="#kontak" className="hover:text-indigo-600 transition">Lokasi</a>
              </div>
            )}

            {/* Navbar action buttons */}
            <div className="flex items-center gap-3" id="navbar-actions-area">
              
              {/* Dynamic Interactive Cart element */}
              {activeScreen === 'landing' && (
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="p-2 sm:px-4 sm:py-2.5 bg-indigo-50 border border-indigo-100/70 hover:bg-indigo-100/60 text-indigo-700 rounded-full relative flex items-center gap-2 transition-all cursor-pointer shadow-xs active:translate-y-0.5"
                  id="navbar-cart-trigger"
                >
                  <ShoppingCart className="w-4 h-4 text-indigo-600" />
                  <span className="hidden sm:inline font-black text-[10px] uppercase tracking-wider">Keranjang</span>
                  {cartTotalQty > 0 && (
                    <span className="absolute -top-1 -right-1.5 w-5 h-5 bg-rose-500 border border-white text-white font-mono text-[9px] font-black rounded-full flex items-center justify-center shadow-xs">
                      {cartTotalQty}
                    </span>
                  )}
                </button>
              )}              {/* Staff navigation toggle button */}
              {currStaffUser ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveScreen((prev) => (prev === 'landing' ? 'admin' : 'landing'))}
                    className="hidden sm:inline-flex px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-black uppercase tracking-wider transition duration-200 shadow-sm cursor-pointer"
                  >
                    {activeScreen === 'landing' ? 'Ke CMS Admin' : 'Ke Landing Page'}
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="p-2.5 bg-slate-100 hover:bg-rose-50 border-2 border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-600 rounded-full transition cursor-pointer"
                    title={`Sign Out Admin (${currStaffUser.name})`}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-full text-xs font-black uppercase tracking-wider shadow-xs transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-white" />
                  <span>Admin Login</span>
                </button>
              )}

              {/* Mobile hamburger menu */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg bg-slate-150 hover:bg-slate-200 text-neutral-600 transition"
                id="navbar-mobile-toggle"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile slide menu container */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-slate-100 bg-white px-4 py-5 space-y-4 shadow-lg text-xs tracking-wider font-semibold uppercase"
            >
              {activeScreen === 'landing' ? (
                <>
                  <a href="#" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-neutral-600 hover:text-indigo-600">Home</a>
                  <a href="#katalog" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-neutral-600 hover:text-indigo-600">Katalog</a>
                  <a href="#tentang" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-neutral-600 hover:text-indigo-600">Tentang Usaha</a>
                  <a href="#galeri" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-neutral-600 hover:text-indigo-600">Galeri Demo</a>
                  <a href="#kontak" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-neutral-600 hover:text-indigo-600">Lokasi & Alamat</a>
                </>
              ) : (
                <button
                  onClick={() => { setActiveScreen('landing'); setMobileMenuOpen(false); }}
                  className="w-full text-indigo-650 font-bold block text-left py-2"
                >
                  &larr; Balik ke Home Landing Page
                </button>
              )}

              <div className="pt-4 border-t border-slate-100 flex flex-col space-y-2">
                {currStaffUser ? (
                  <>
                    <button
                      onClick={() => { setActiveScreen(activeScreen === 'landing' ? 'admin' : 'landing'); setMobileMenuOpen(false); }}
                      className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-bold text-center"
                    >
                      {activeScreen === 'landing' ? 'Masuk CMS Panel' : 'Lihat Live Web'}
                    </button>
                    <button
                      onClick={handleSignOut}
                      className="w-full py-2.5 bg-rose-50 text-rose-600 rounded-lg font-bold text-center"
                    >
                      Sign Out Admin ({currStaffUser.name})
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => { setIsLoginModalOpen(true); setMobileMenuOpen(false); }}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-950 text-white rounded-lg font-bold text-center"
                  >
                    Sign In Admin (Email & Password)
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Primary Window Panels switch on selection screens */}
      {sysLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-32 space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin" />
          <span className="text-xs text-slate-400 font-mono">Menyelaraskan data real-time...</span>
        </div>
      ) : activeScreen === 'admin' && currStaffUser ? (
        <div className="flex-1">
          <AdminDashboard currentUser={currStaffUser} adminEmail={currStaffUser.email} onClose={() => { setActiveScreen('landing'); refreshLandingData(); }} />
        </div>
      ) : (
        <main className="flex-1">
          
          {/* Hero Banner Area */}
          <Hero 
            settings={activeSettings} 
            onExploreProducts={() => {
              const el = document.getElementById('katalog');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }} 
          />

          {/* Dynamic Katalog Products Section */}
          <section id="katalog" className="py-20 bg-slate-100/60 relative border-b border-slate-100 scroll-mt-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              
              {/* Product list Headers */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6" id="katalog-header">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-indigo-700 rounded-full font-black text-[10px] uppercase font-mono tracking-wider w-fit border border-slate-100 shadow-xs">
                    <Filter className="w-3.5 h-3.5" /> Katalog Terkini
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">katalog proyektor pilihan</h2>
                  <p className="text-sm text-slate-605 max-w-xl font-bold leading-relaxed">
                    Setiap unit melewati 30 parameter QC ketat. Garansi penuh ganti mesin atau uang kembali gratis 100% jika unit bermasalah.
                  </p>
                </div>

                {/* Instant Search Bar with bold design */}
                <div className="relative w-full max-w-xs border border-slate-200 rounded-xl bg-white shadow-xs overflow-hidden">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 font-black" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari tipe proyektor..."
                    className="w-full pl-11 pr-4 py-3 text-xs font-black tracking-wide bg-transparent focus:outline-none placeholder-slate-400 uppercase"
                  />
                </div>
              </div>

              {/* Brand filters rail with bold borders */}
              <div className="flex gap-2 overflow-x-auto pb-2 font-mono scrollbar-none" id="brand-filters-rail">
                {brandsList.map((brand) => (
                  <button
                    key={brand}
                    onClick={() => setSelectedBrandFilter(brand)}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all border-2 cursor-pointer ${
                      selectedBrandFilter === brand
                        ? 'bg-indigo-600 border-slate-950 text-white shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                        : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800 hover:border-slate-800'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>

              {/* Dynamic Catalog Grids */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-24 bg-slate-50 rounded-3xl border border-slate-100 text-sm text-slate-500 max-w-md mx-auto space-y-3">
                  <HelpCircle className="w-10 h-10 text-slate-350 mx-auto animate-bounce" />
                  <div>
                    <span className="font-bold text-slate-700 block">Maaf, Unit Belum Tersedia</span>
                    <span className="text-xs text-slate-400 font-light block mt-1">Coba bersihkan pencarian atau hubungi CS WhatsApp kami.</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredProducts.map((product) => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onSelect={(p) => setSelectedProduct(p)} 
                    />
                  ))}
                </div>
              )}

            </div>
          </section>

          {/* Dynamic Profil Tentang & FAQ Articles Section */}
          <AboutSection settings={activeSettings} articles={articles} />

          {/* Videos demonstration section */}
          <VideosSection videos={videos} />

          {/* Map Location & physical details Section */}
          <MapSection settings={activeSettings} />

        </main>
      )}

      {/* --- CORE DRAWER/MODAL STATIONS --- */}
      
      {/* Product Detail Modal */}
      <ProductModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onAddToCart={handleAddToCart} 
      />

      {/* Shopping Cart sliding drawer page */}
      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cartItems} 
        onUpdateQty={handleUpdateCartQty} 
        onRemoveItem={handleRemoveFromCart} 
        onClearCart={handleClearCart} 
        shopSettings={activeSettings}
      />

      {/* Standard Beautiful Footers */}
      <footer className="bg-slate-950 text-gray-400 pt-16 pb-8 border-t border-slate-900" id="primary-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 border-b border-slate-900 pb-12 text-xs">
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-650 flex items-center justify-center">
                <Tv className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm text-white tracking-tight">{activeSettings.shopName}</span>
            </div>
            <p className="font-light leading-relaxed text-gray-400">
              {activeSettings.footerText}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-gray-200 uppercase tracking-widest text-[10px]">Tautan Navigasi</h4>
            <ul className="space-y-2.5 font-light">
              <li><a href="#" className="hover:text-white transition">Home Banner</a></li>
              <li><a href="#katalog" className="hover:text-white transition">Katalog Stok</a></li>
              <li><a href="#tentang" className="hover:text-white transition">Tentang Kami</a></li>
              <li><a href="#galeri" className="hover:text-white transition">Galeri Demo</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-gray-200 uppercase tracking-widest text-[10px]">Layanan & Fitur</h4>
            <ul className="space-y-2.5 font-light text-slate-350">
              {(activeSettings.services || []).map((serviceName, idx) => (
                <li key={idx} className="hover:text-white transition">
                  <span>{serviceName}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-gray-200 uppercase tracking-widest text-[10px]">Butuh Bantuan?</h4>
            <div className="space-y-2 font-light">
              <span className="block leading-tight">Hubungi Whatsapp Admin CS kami via chat cepat langsung:</span>
              <a 
                href={`https://wa.me/${activeSettings.phone.replace(/[^0-9]/g, '')}`} 
                target="_blank" 
                rel="noreferrer" 
                className="font-bold font-mono text-cyan-400 block hover:underline text-sm"
              >
                {activeSettings.phone}
              </a>
            </div>
          </div>

        </div>

        {/* Outer credit line */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500 font-sans">
          <span>&copy; {new Date().getFullYear()} {activeSettings.footerCopyright}</span>
          <div className="flex gap-4">
            <button
              onClick={() => currStaffUser ? setActiveScreen('admin') : setIsLoginModalOpen(true)} 
              className="hover:text-indigo-400 transition cursor-pointer flex items-center gap-1 font-mono uppercase"
            >
              🔐 Admin Panel Login
            </button>
            <span className="select-none">|</span>
            <span>Versi Produksi Standard (SPA Fullstack)</span>
          </div>
        </div>
      </footer>

      {/* Staff Login Modal dialog */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop blur effect */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLoginModalOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 sm:p-8 shrink-0 overflow-hidden z-10 space-y-5"
            >
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-650 block font-mono">STAFF ACCESS CONTROL</span>
                  <h3 className="text-lg font-black text-slate-950 uppercase tracking-tight">Kredensial Login Staf</h3>
                </div>
                <button
                  onClick={() => setIsLoginModalOpen(false)}
                  className="p-1 px-2 text-slate-400 hover:text-slate-950 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Login Errors Alert box */}
              {loginError && (
                <div className="p-3 bg-rose-50 border border-rose-300 text-rose-900 text-[11px] font-bold rounded-xl">
                  <span className="block">{loginError}</span>
                </div>
              )}

              {/* Submit Form */}
              <form onSubmit={handleStaffLoginSubmit} className="space-y-4 text-xs font-bold text-slate-800">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Email Akun Staf</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="nama@focusprojector.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-250 text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Password Kunci</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan Password"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-250 text-slate-900 placeholder:text-slate-400 focus:outline-none font-mono"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-black uppercase tracking-wider shadow-sm active:translate-y-0.5 transition cursor-pointer"
                >
                  {loginLoading ? 'Memverifikasi...' : 'Masuk CMS Admin'}
                </button>
              </form>

              {/* Demo test seed accounts list inside login card for local simulation comfort */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl space-y-1.5">
                <div className="flex items-center gap-1 font-bold text-[10px] text-slate-500 uppercase font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Kredensial Akun Seeding</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 text-[10px] font-mono text-slate-600">
                  <div className="bg-white p-2 rounded-lg border border-slate-150">
                    <strong className="text-indigo-650 uppercase block font-sans text-[8px] mb-0.5">Role Super Admin (Akses Penuh):</strong>
                    <div className="flex justify-between">
                      <span>User: <span className="font-bold">info@focusprojector.com</span></span>
                      <span>Pass: <span className="font-bold text-slate-800 bg-slate-100 px-1 rounded">focus123</span></span>
                    </div>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-150">
                    <strong className="text-slate-800 uppercase block font-sans text-[8px] mb-0.5">Role Operator (Akses Terbatas):</strong>
                    <div className="flex justify-between">
                      <span>User: <span className="font-bold">operator@focusprojector.com</span></span>
                      <span>Pass: <span className="font-bold text-slate-800 bg-slate-100 px-1 rounded">operator123</span></span>
                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

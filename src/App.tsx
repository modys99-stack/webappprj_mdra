import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tv, Menu, X, ShoppingCart, User, LogOut, LogIn, Sparkles, Filter, 
  HelpCircle, Eye, Search, Heart, Share2, CornerDownRight 
} from 'lucide-react';

// Import Firebase Auth wrappers
import { auth, signInWithGoogle, logOut, testFirestoreConnection } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

// Import Types
import { Product, Article, Video, ShopSettings, CartItem } from './types';

// Import Helper APIs
import { 
  seedDatabaseIfEmpty, 
  fetchProducts, 
  fetchArticles, 
  fetchVideos, 
  fetchShopSettings 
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

  // Auth States
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Initialize Connection and seed database
  useEffect(() => {
    async function initializeSystem() {
      try {
        // Test Firestore connection
        await testFirestoreConnection();
        
        // Auto-seed database if empty
        await seedDatabaseIfEmpty();

        // Load items from database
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

  // Auth observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.email === 'modys99@gmail.com' && currentUser.emailVerified) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsub();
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
  const handleAdminSignIn = async () => {
    try {
      const loggedUser = await signInWithGoogle();
      if (loggedUser && loggedUser.email === 'modys99@gmail.com') {
        setIsAdmin(true);
        setActiveScreen('admin');
        setMobileMenuOpen(false);
      } else {
        setIsAdmin(false);
        alert('Maaf, email Anda (' + loggedUser.email + ') belum terdaftar sebagai Super Admin.');
        await logOut();
      }
    } catch (e) {
      console.error('Sign-in cancelled or failed', e);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setIsAdmin(false);
      setActiveScreen('landing');
      setMobileMenuOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  // Safe rendering values if settings is still bootstrapping
  const activeSettings = shopSettings || {
    shopName: 'Focus Projector Lenteng Agung',
    aboutTitle: 'Toko Proyektor Seken Berkualitas & Terpercaya',
    aboutContent: 'Menghadirkan proyektor seken pilihan dengan rincian jam lampu apa adanya.',
    address: 'Jl. Raya Lenteng Agung No.45, Jagakarsa, Jakarta Selatan',
    phone: '+6281234567890',
    email: 'info@focusprojector.com',
    coordinates: '-6.3245, 106.8322'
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
    <div className="min-h-screen flex flex-col font-sans text-neutral-800 bg-slate-50/50" id="main-application-panel">
      
      {/* Dynamic Navigation Header bar */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-xs" id="primary-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Store brand launcher branding */}
            <div className="flex items-center gap-2.5 cursor-pointer select-none" onClick={() => { setActiveScreen('landing'); window.scrollTo(0, 0); }}>
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-xl shadow-[2px_2px_0px_#000] border-2 border-slate-950">
                P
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
                  className="p-2 sm:px-4 sm:py-2.5 bg-indigo-50 border-2 border-slate-950 text-indigo-700 rounded-full relative flex items-center gap-2 transition-all cursor-pointer shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                  id="navbar-cart-trigger"
                >
                  <ShoppingCart className="w-4 h-4 text-indigo-650" />
                  <span className="hidden sm:inline font-black text-[10px] uppercase tracking-wider">Keranjang</span>
                  {cartTotalQty > 0 && (
                    <span className="absolute -top-1 -right-1.5 w-5 h-5 bg-rose-500 border-2 border-slate-950 text-white font-mono text-[9px] font-black rounded-full flex items-center justify-center">
                      {cartTotalQty}
                    </span>
                  )}
                </button>
              )}

              {/* Super Admin navigation toggle button */}
              {isAdmin ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveScreen((prev) => (prev === 'landing' ? 'admin' : 'landing'))}
                    className="hidden sm:inline-flex px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-black uppercase tracking-wider transition duration-200 border-2 border-slate-950 shadow-[2px_2px_0px_rgba(0,0,0,1)] cursor-pointer"
                  >
                    {activeScreen === 'landing' ? 'Ke CMS Admin' : 'Ke Landing Page'}
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="p-2.5 bg-slate-100 hover:bg-rose-50 border-2 border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-600 rounded-full transition cursor-pointer"
                    title="Sign Out Admin"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAdminSignIn}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 border-2 border-slate-950 hover:bg-indigo-600 text-white rounded-full text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_rgba(79,70,229,1)] transition cursor-pointer"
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
                {isAdmin ? (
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
                      Sign Out Admin
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleAdminSignIn}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-950 text-white rounded-lg font-bold text-center"
                  >
                    Sign In Admin (Google)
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
      ) : activeScreen === 'admin' && isAdmin ? (
        <div className="flex-1">
          <AdminDashboard adminEmail="modys99@gmail.com" onClose={() => { setActiveScreen('landing'); refreshLandingData(); }} />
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
          <section id="katalog" className="py-20 bg-slate-100/60 relative border-b-2 border-slate-200 scroll-mt-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              
              {/* Product list Headers */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6" id="katalog-header">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-indigo-700 rounded-full font-black text-[10px] uppercase font-mono tracking-wider w-fit border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                    <Filter className="w-3.5 h-3.5" /> Katalog Terkini
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">katalog proyektor pilihan</h2>
                  <p className="text-sm text-slate-605 max-w-xl font-bold leading-relaxed">
                    Setiap unit melewati 30 parameter QC ketat. Garansi penuh ganti mesin atau uang kembali gratis 100% jika unit bermasalah.
                  </p>
                </div>

                {/* Instant Search Bar with bold design */}
                <div className="relative w-full max-w-xs border-2 border-slate-950 rounded-xl bg-white shadow-[3px_3px_0px_rgba(0,0,0,1)] overflow-hidden">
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
              Bengkel & Gudang kerja proyektor seken No.1 di Lenteng Agung, Jakarta Selatan. Terlengkap, teruji 30 parameter QC & real garansi.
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
            <ul className="space-y-2.5 font-light">
              <li><span>Sewa Proyektor Jabodetabek</span></li>
              <li><span>Ganti Lampu & Regenerasi Chip</span></li>
              <li><span>Servis Mainboard Cepat & Bergaransi</span></li>
              <li><span>Konsultasi Throw Ratio Ruang Aula</span></li>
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
          <span>&copy; {new Date().getFullYear()} {activeSettings.shopName}. Hak Cipta Dilindungi Undang-Undang.</span>
          <div className="flex gap-4">
            <button
              onClick={handleAdminSignIn} 
              className="hover:text-indigo-400 transition cursor-pointer flex items-center gap-1 font-mono uppercase"
            >
              🔐 Admin Panel Login
            </button>
            <span className="select-none">|</span>
            <span>Versi Produksi Standard (SPA Fullstack)</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

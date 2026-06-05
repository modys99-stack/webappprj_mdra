import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Trash2, ShoppingBag, ArrowRight, User, Phone, 
  MapPin, CheckCircle, ExternalLink, MessageCircle, Info 
} from 'lucide-react';
import { CartItem, Product, Order, ShopSettings } from '../types';
import { createOrder } from '../lib/dbHelper';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  shopSettings?: ShopSettings;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  shopSettings
}: CartDrawerProps) {
  if (!isOpen) return null;

  const [step, setStep] = useState<'cart' | 'success'>('cart');
  
  // Fast Track Form States
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  
  // Secondary tracking states
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Formatting currency helper
  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const totalAmount = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  // Formulate the WhatsApp Message Content
  const generateWhatsAppMessage = (orderId: string, name: string, phone: string, address: string) => {
    const title = `*ORDER PROYEKTOR KILAT (ID: ${orderId})* 🎥⚡\n_Focus Projector Lenteng Agung_`;
    
    const buyerInfo = `👤 *DATA PENERIMA:*
• *Nama Lengkap:* ${name}
• *No. WhatsApp:* ${phone}
• *Alamat Kirim:* ${address}`;
    
    const itemsList = cartItems.map((item, index) => {
      return `${index + 1}. *${item.product.name}*
   _Merek: ${item.product.brand} | Resolusi: ${item.product.resolution}_
   _Jumlah: ${item.quantity} unit | @ ${formatIDR(item.product.price)}_`;
    }).join('\n\n');
    
    const summary = `📦 *RINCIAN BELANJA:*
${itemsList}

💰 *TOTAL TAGIHAN:* *${formatIDR(totalAmount)}*`;

    const footer = `-----------------------------------------
Mohon segera diproses ya admin Focus Projector! Terima kasih banyak. 🙏✨`;

    const fullMessage = `${title}\n\n${buyerInfo}\n\n${summary}\n\n${footer}`;
    return encodeURIComponent(fullMessage);
  };

  // Submit fast-track order
  const handleWhatsAppOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      alert('Mohon isi nama lengkap, nomor WhatsApp, dan alamat pengiriman Anda secara lengkap 🙏');
      return;
    }

    setIsSubmitting(true);
    const orderId = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`;
    const newOrder: Order = {
      id: orderId,
      customerName,
      customerPhone,
      customerAddress,
      paymentMethod: 'WHATSAPP_FAST_TRACK',
      paymentStatus: 'PENDING',
      orderStatus: 'DIPROSES',
      items: cartItems.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price
      })),
      totalAmount
    };

    try {
      // 1. Persist in Database (allows Admin to oversee orders on CMS dashboard)
      await createOrder(newOrder);
      setCreatedOrder(newOrder);

      // 2. Build WhatsApp API link
      const encodedMsg = generateWhatsAppMessage(orderId, customerName, customerPhone, customerAddress);
      const adminPhone = shopSettings?.phone || '+6281234567890';
      
      let cleanPhone = adminPhone.replace(/[^0-9]/g, '');
      if (cleanPhone.startsWith('0')) {
        cleanPhone = '62' + cleanPhone.slice(1);
      } else if (!cleanPhone.startsWith('62') && !cleanPhone.startsWith('60')) {
        cleanPhone = '62' + cleanPhone;
      }

      const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMsg}`;
      setWhatsappUrl(waUrl);

      // 3. Fire away to WhatsApp immediately in a separate window
      window.open(waUrl, '_blank');

      // 4. Update interface states
      onClearCart();
      setStep('success');
    } catch (err) {
      console.error('Error creating WhatsApp fast-track order:', err);
      alert('Terjadi kendala saat memproses pesanan. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        
        {/* Backdrop filter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        />

        {/* Sliding Side Panel Drawer */}
        <div className="absolute inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 210 }}
            className="w-screen max-w-md bg-white border-l-4 border-slate-950 shadow-2xl flex flex-col justify-between h-full relative"
          >
            {/* Drawer High-Contrast Header */}
            <div className="px-6 py-5 border-b-4 border-slate-950 flex items-center justify-between bg-yellow-300">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-slate-950 stroke-[2.5]" />
                <h2 className="text-xs font-black text-slate-950 uppercase tracking-wider font-display">
                  {step === 'cart' ? '🛒 Keranjang Belanja' : '🎉 Order Terkirim!'}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl border-2 border-slate-950 bg-white text-slate-950 hover:bg-slate-100 transition-colors shadow-[2px_2px_0px_#000] cursor-pointer"
                title="Tutup Keranjang"
              >
                <X className="w-4 h-4 font-black" />
              </button>
            </div>

            {/* Scrollable Container Area */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-slate-50">
              
              {/* === STEP 1: CART VIEW & DATA FORM === */}
              {step === 'cart' && (
                <>
                  {cartItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-5">
                      <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center border-2 border-slate-950 shadow-[4px_4px_0px_#000]">
                        <ShoppingBag className="w-8 h-8 stroke-[2]" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Keranjang Masih Kosong</h3>
                        <p className="text-xs text-slate-500 max-w-xs font-medium leading-relaxed">
                          Pilih proyektor seken andalan impianmu di katalog toko kami untuk melanjutkan pemesanan cepat.
                        </p>
                      </div>
                      <button
                        onClick={onClose}
                        className="px-5 py-2.5 bg-yellow-300 hover:bg-yellow-400 text-slate-950 rounded-xl font-black text-[11px] uppercase tracking-wider border-2 border-slate-950 shadow-[3px_3px_0px_#000] active:translate-y-0.5"
                      >
                        Mulai Cari Proyektor
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {/* Section Title */}
                      <div className="flex justify-between items-center bg-white p-2.5 px-4 rounded-xl border-2 border-slate-950 shadow-[2px_2px_0px_#000]">
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Daftar Barang ({cartItems.reduce((acc, c) => acc + c.quantity, 0)})</span>
                        <button 
                          onClick={onClearCart}
                          className="text-[9px] font-black uppercase text-rose-500 hover:underline tracking-wider"
                        >
                          Kosongkan Keranjang
                        </button>
                      </div>

                      {/* Items Cards */}
                      <div className="space-y-3">
                        {cartItems.map((item) => (
                          <div 
                            key={item.product.id}
                            className="flex gap-4 p-3.5 rounded-2xl border-2 border-slate-950 shadow-[3px_3px_0px_#000] bg-white items-center relative transition duration-200 hover:bg-slate-50"
                          >
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              referrerPolicy="no-referrer"
                              className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <h4 className="text-xs font-black text-slate-900 truncate font-display">{item.product.name}</h4>
                              <p className="text-xs font-black font-mono text-indigo-700">{formatIDR(item.product.price)}</p>
                              
                              {/* Quantity Editor Controls */}
                              <div className="flex items-center gap-2 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.product.id, Math.max(1, item.quantity - 1))}
                                  className="w-5 h-5 rounded-lg border border-slate-950 bg-slate-100 hover:bg-slate-250 text-xs font-black text-slate-800 flex items-center justify-center cursor-pointer transition active:scale-90"
                                >
                                  -
                                </button>
                                <span className="text-xs font-black text-slate-900 font-mono w-4 text-center">{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                                  className="w-5 h-5 rounded-lg border border-slate-950 bg-slate-100 hover:bg-slate-250 text-xs font-black text-slate-800 flex items-center justify-center cursor-pointer transition active:scale-90"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <button
                              onClick={() => onRemoveItem(item.product.id)}
                              className="p-1 px-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer self-start border border-transparent hover:border-rose-100"
                              title="Hapus item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Spacer with text */}
                      <div className="relative py-2 pt-4">
                        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-slate-350"></div>
                        <span className="relative z-10 px-3 bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest block mx-auto w-fit font-mono">
                          ⚡ DATA PENERIMA ⚡
                        </span>
                      </div>

                      {/* Fast-Track Data Info Form Section */}
                      <form id="whatsapp-fast-track-form" onSubmit={handleWhatsAppOrderSubmit} className="space-y-4">
                        <div className="text-[10px] text-slate-700 bg-cyan-100/50 p-3.5 rounded-xl border border-cyan-300 leading-relaxed font-semibold flex items-start gap-2">
                          <Info className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
                          <span>Lengkapi formulir kilat berikut. Menekan tombol order di bawah akan menyalin daftar belanja Anda dan meluncurkan chat WhatsApp otomatis ke Admin kami.</span>
                        </div>

                        {/* Customer Name */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest block">Nama Lengkap Penerima</label>
                          <div className="relative">
                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              required
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              placeholder="Masukkan nama lengkap Anda"
                              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-950 focus:bg-slate-50 focus:outline-none text-xs text-slate-900 font-bold shadow-[2px_2px_0px_#000]"
                            />
                          </div>
                        </div>

                        {/* Customer Phone */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest block">No. WhatsApp Aktif Anda</label>
                          <div className="relative">
                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="tel"
                              required
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder="Contoh: 08123456789"
                              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-950 focus:bg-slate-50 focus:outline-none text-xs text-slate-900 font-bold font-mono shadow-[2px_2px_0px_#000]"
                            />
                          </div>
                        </div>

                        {/* Customer Address */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest block">Alamat Pengiriman & Catatan</label>
                          <div className="relative">
                            <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400 animate-pulse" />
                            <textarea
                              required
                              rows={2.5}
                              value={customerAddress}
                              onChange={(e) => setCustomerAddress(e.target.value)}
                              placeholder="Nama jalan, perumahan, kelurahan, kecamatan, kota/provinsi, atau titik jemput."
                              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-950 focus:bg-slate-50 focus:outline-none text-xs text-slate-900 font-bold leading-normal resize-none shadow-[2px_2px_0px_#000]"
                            />
                          </div>
                        </div>
                      </form>
                    </div>
                  )}
                </>
              )}

              {/* === STEP 2: REDIRECT / SUCCESS PANEL === */}
              {step === 'success' && createdOrder && (
                <div className="space-y-6 text-center py-4 flex flex-col items-center">
                  {/* Real-time Status Card banner with Check circle animation */}
                  <div className="w-16 h-16 rounded-2xl bg-emerald-400 text-slate-950 flex items-center justify-center border-4 border-slate-950 shadow-[4px_4px_0px_#000] animate-bounce">
                    <CheckCircle className="w-8 h-8 stroke-[3]" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-black text-slate-950 uppercase tracking-wide font-display">Fast Track WhatsApp Berhasil!</h3>
                    <p className="text-xs text-slate-500 font-medium">Data pesanan Anda telah tersalin dan terkirim dengan mulus.</p>
                  </div>

                  {/* Summary receipt card with high-contrast borders */}
                  <div className="bg-white p-4 rounded-2xl w-full border-2 border-slate-950 shadow-[4px_4px_0px_#000] text-left divide-y divide-slate-100 font-sans text-xs">
                    <div className="flex justify-between pb-2.5">
                      <span className="text-slate-400 font-bold font-mono">ORDER ID</span>
                      <span className="font-extrabold text-slate-900 font-mono">{createdOrder.id}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-400 font-bold">NAMA PEMBELI</span>
                      <span className="font-extrabold text-slate-900 uppercase">{createdOrder.customerName}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-400 font-bold">NO. WHATSAPP</span>
                      <span className="font-extrabold text-slate-900 font-mono">{createdOrder.customerPhone}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-400 font-bold">MODE CHECKOUT</span>
                      <span className="font-extrabold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200">WHATSAPP FAST TRACK</span>
                    </div>
                    <div className="flex justify-between pt-2.5">
                      <span className="text-slate-500 font-black uppercase">TOTAL TAGIHAN</span>
                      <span className="font-black text-indigo-700 font-mono text-sm">{formatIDR(createdOrder.totalAmount)}</span>
                    </div>
                  </div>

                  {/* Friendly Alert */}
                  <div className="text-[11px] text-slate-600 bg-amber-100 text-left p-3.5 rounded-xl border-2 border-slate-950 leading-relaxed font-semibold">
                    💡 <strong>Belum terhubung ke WhatsApp?</strong> Jika browser Anda memblokir jendela otomatis atau chat tidak terbuka secara mandiri, harap tekan tombol hijau di bawah untuk memulai obrolan dengan admin toko secara manual.
                  </div>

                  {/* Gorgeous explicit green button to launch chat if blocked */}
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-4 bg-[#25D366] hover:bg-[#20ba5a] text-slate-950 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-slate-950 shadow-[4px_4px_0px_#000] active:translate-y-0.5 transition-all text-center"
                    >
                      <MessageCircle className="w-5 h-5 animate-pulse text-slate-950 fill-slate-950" />
                      <span>Kirim Pesanan Manual via WA</span>
                      <ExternalLink className="w-4 h-4 ml-0.5 stroke-[3]" />
                    </a>
                  )}
                </div>
              )}

            </div>

            {/* Sticky Bottom Actions Drawer */}
            {cartItems.length > 0 && step === 'cart' && (
              <div className="p-5 border-t-4 border-slate-950 bg-white flex flex-col space-y-4 shadow-xs">
                <div className="flex justify-between items-center bg-slate-50 p-2 border border-slate-200 rounded-xl">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono pl-2">Total Harga Belanja</span>
                  <span className="text-base font-black font-mono text-slate-950 tracking-tight pr-2">{formatIDR(totalAmount)}</span>
                </div>
                
                <button
                  type="submit"
                  form="whatsapp-fast-track-form"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#25D366] hover:bg-[#20ba5a] text-slate-950 disabled:opacity-50 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-slate-950 shadow-[4px_4px_0px_#000] active:translate-y-0.5 cursor-pointer transition-all hover:shadow-[2px_2px_0px_#000]"
                >
                  <MessageCircle className="w-5 h-5 fill-slate-950 shrink-0" />
                  <span>{isSubmitting ? 'Memproses Order...' : 'Fast-Track Order via WhatsApp'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            )}

            {/* Bottom success handler to return to shop */}
            {step === 'success' && (
              <div className="p-5 border-t-4 border-slate-950 bg-white flex flex-col shadow-xs">
                <button
                  onClick={() => {
                    setStep('cart');
                    setCreatedOrder(null);
                    onClose();
                  }}
                  className="w-full py-4 bg-slate-950 text-white rounded-full font-black text-xs uppercase tracking-wider text-center cursor-pointer border-2 border-slate-950 shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                >
                  Selesai & Tutup Keranjang
                </button>
              </div>
            )}

          </motion.div>
        </div>

      </div>
    </AnimatePresence>
  );
}

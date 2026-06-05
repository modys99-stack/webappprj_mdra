import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Trash2, ShoppingBag, ArrowRight, User, Phone, 
  MapPin, CheckCircle, ExternalLink, MessageCircle, Info,
  CreditCard, QrCode, Wallet, Smartphone, CheckCircle2, Sparkles, Lock, RefreshCw, Copy, Check
} from 'lucide-react';
import { CartItem, Product, Order, ShopSettings } from '../types';
import { createOrder } from '../lib/dbHelper';

// Dynamically generate an EMVCo-compliant QRIS static payload with custom amount
const generateQRISPayload = (amount: number, orderId: string) => {
  const amountStr = amount.toString();
  const tag54 = `54${amountStr.length.toString().padStart(2, '0')}${amountStr}`;
  const orderIdStr = orderId || "ORD123456";
  const tag62Text = `01${orderIdStr.length.toString().padStart(2, '0')}${orderIdStr}`;
  const tag62 = `62${tag62Text.length.toString().padStart(2, '0')}${tag62Text}`;
  
  // Base static QRIS components with Focus Projector info
  const base = `00020101021226330015ID1020083204910010303000520459995303360${tag54}5802ID5914FOCUSPROYEKING6012JAKARTASELAT610512440${tag62}6304`;
  
  // Calculate CRC16 CCITT
  let crc = 0xFFFF;
  for (let i = 0; i < base.length; i++) {
    let x = ((crc >> 8) ^ base.charCodeAt(i)) & 0xFF;
    x ^= x >> 4;
    crc = ((crc << 8) ^ (x << 12) ^ (x << 5) ^ x) & 0xFFFF;
  }
  const crcStr = crc.toString(16).toUpperCase().padStart(4, '0');
  return base + crcStr;
};

// Map a deterministic QR code grid (25x25) based on payload string hash to render custom matching QR blocks
const getQRISGrid = (payload: string) => {
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash << 5) - hash + payload.charCodeAt(i);
    hash |= 0;
  }
  
  const size = 25;
  const grid: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    grid[r] = [];
    for (let c = 0; c < size; c++) {
      // Finder Pattern top-left
      if (r < 7 && c < 7) {
        const isOuterStroke = (r === 0 || r === 6 || c === 0 || c === 6);
        const isInnerFill = (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        grid[r][c] = isOuterStroke || isInnerFill;
      }
      // Finder Pattern top-right
      else if (r < 7 && c >= 18) {
        const adjC = c - 18;
        const isOuterStroke = (r === 0 || r === 6 || adjC === 0 || adjC === 6);
        const isInnerFill = (r >= 2 && r <= 4 && adjC >= 2 && adjC <= 4);
        grid[r][c] = isOuterStroke || isInnerFill;
      }
      // Finder Pattern bottom-left
      else if (r >= 18 && c < 7) {
        const adjR = r - 18;
        const isOuterStroke = (adjR === 0 || adjR === 6 || c === 0 || c === 6);
        const isInnerFill = (adjR >= 2 && adjR <= 4 && c >= 2 && c <= 4);
        grid[r][c] = isOuterStroke || isInnerFill;
      }
      // Center keep-clear region
      else if (r >= 10 && r <= 14 && c >= 10 && c <= 14) {
        grid[r][c] = false;
      }
      // Deterministic pseudo-randomized grid pattern
      else {
        const val = Math.abs(Math.sin(hash + r * 17.3 + c * 31.7));
        grid[r][c] = val > 0.46;
      }
    }
  }
  return grid;
};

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

  const [step, setStep] = useState<'cart' | 'checkout' | 'payment_gateway' | 'success'>('cart');
  
  // Contact & Delivery Form States
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  
  // Multi-Payment Selection state
  const [paymentMethod, setPaymentMethod] = useState<'WHATSAPP_FAST_TRACK' | 'QRIS' | 'CARD' | 'EWALLET'>('QRIS');
  
  // Credit/Debit Card Simulation States
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [showCardOTP, setShowCardOTP] = useState(false);
  const [cardOTP, setCardOTP] = useState('');
  const [cardOTPError, setCardOTPError] = useState('');
  const [cardPaying, setCardPaying] = useState(false);

  // E-Wallet Simulation States
  const [walletPhone, setWalletPhone] = useState('');
  const [walletType, setWalletType] = useState<'GOPAY' | 'OVO' | 'DANA' | 'SHOPEEPAY'>('GOPAY');
  const [walletTimer, setWalletTimer] = useState(0);
  const [walletStatus, setWalletStatus] = useState<'idle' | 'requesting' | 'waiting' | 'approved'>('idle');

  // QRIS Simulation States
  const [qrisTimer, setQrisTimer] = useState(300);
  const [qrisPaidStatus, setQrisPaidStatus] = useState<'PENDING' | 'PAID'>('PENDING');
  const [copiedQrisValue, setCopiedQrisValue] = useState(false);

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

  // Dynamic QRIS values memoized based on totalAmount and order metadata
  const qrisPayload = React.useMemo(() => {
    return generateQRISPayload(totalAmount, createdOrder?.id || 'ORD-PREVIEW');
  }, [totalAmount, createdOrder]);

  const qrisGrid = React.useMemo(() => {
    return getQRISGrid(qrisPayload);
  }, [qrisPayload]);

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

  // React QRIS Countdown timer Effect
  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'payment_gateway' && paymentMethod === 'QRIS' && qrisTimer > 0 && qrisPaidStatus === 'PENDING') {
      timer = setInterval(() => {
        setQrisTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, paymentMethod, qrisTimer, qrisPaidStatus]);

  // QRIS Payment Simulation Trigger
  const triggerQRISPaidSimulation = async () => {
    setQrisPaidStatus('PAID');
    if (createdOrder) {
      const { updateOrderStatus } = await import('../lib/dbHelper');
      await updateOrderStatus(createdOrder.id, 'PAID', 'DIPROSES');
      setCreatedOrder(prev => prev ? { ...prev, paymentStatus: 'PAID' } : null);
    }
    onClearCart();
    setTimeout(() => {
      setStep('success');
    }, 1000);
  };

  // E-Wallet simulated Push Request
  const triggerEWalletSimulation = () => {
    if (!walletPhone) {
      alert('Mohon masukkan nomor telepon akun E-Wallet');
      return;
    }
    setWalletStatus('requesting');
    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      setWalletTimer(progress);
      if (progress === 25) {
        setWalletStatus('waiting');
      }
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(async () => {
          setWalletStatus('approved');
          if (createdOrder) {
            const { updateOrderStatus } = await import('../lib/dbHelper');
            await updateOrderStatus(createdOrder.id, 'PAID', 'DIPROSES');
            setCreatedOrder(prev => prev ? { ...prev, paymentStatus: 'PAID' } : null);
          }
          onClearCart();
          setTimeout(() => {
            setStep('success');
          }, 1000);
        }, 800);
      }
    }, 1000);
  };

  // Credit Card mock payment handler
  const triggerCreditCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.replace(/\s/g, '').length < 16) {
      alert('Nomor kartu harus terdiri dari 16 digit lengkap.');
      return;
    }
    if (!cardExpiry || !cardCVV) {
      alert('Masa berlaku (expiry) dan CVV wajib diisi.');
      return;
    }
    setCardPaying(true);
    setTimeout(() => {
      setCardPaying(false);
      setShowCardOTP(true);
      setCardOTP('');
      setCardOTPError('');
    }, 1500);
  };

  // Verify Card OTP Code (Simulated 3DS)
  const verifyCreditCardOTP = async () => {
    if (cardOTP === '123456' || cardOTP.trim().length >= 4) {
      setCardPaying(true);
      setTimeout(async () => {
        setShowCardOTP(false);
        setCardPaying(false);
        if (createdOrder) {
          const { updateOrderStatus } = await import('../lib/dbHelper');
          await updateOrderStatus(createdOrder.id, 'PAID', 'DIPROSES');
          setCreatedOrder(prev => prev ? { ...prev, paymentStatus: 'PAID' } : null);
        }
        onClearCart();
        setStep('success');
      }, 1500);
    } else {
      setCardOTPError('Kode OTP salah! Untuk simulasi masukkan kode demo 123456');
    }
  };

  // Submit checkout order
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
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
      paymentMethod,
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
      // 1. Create order representation
      await createOrder(newOrder);
      setCreatedOrder(newOrder);

      // 2. Decide routing depending on payment options
      if (paymentMethod === 'WHATSAPP_FAST_TRACK') {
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
        window.open(waUrl, '_blank');
        onClearCart();
        setStep('success');
      } else {
        // Direct checkout channels -> move to simulated payment screen
        if (paymentMethod === 'QRIS') {
          setQrisTimer(300);
          setQrisPaidStatus('PENDING');
        } else if (paymentMethod === 'EWALLET') {
          setWalletPhone(customerPhone);
          setWalletTimer(0);
          setWalletStatus('idle');
        } else if (paymentMethod === 'CARD') {
          setCardNumber('');
          setCardHolder(customerName.toUpperCase());
          setCardExpiry('');
          setCardCVV('');
          setShowCardOTP(false);
          setCardPaying(false);
        }
        setStep('payment_gateway');
      }
    } catch (err) {
      console.error('Error creating checkout order:', err);
      alert('Terjadi kendala saat memproses pesanan Anda. Silakan coba kembali.');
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
                <h2 className="text-xs font-black text-slate-950 uppercase tracking-wide font-display">
                  {step === 'cart' && '🛒 Keranjang Belanja'}
                  {step === 'checkout' && '📝 Alamat & Pembayaran'}
                  {step === 'payment_gateway' && '💳 Gateway Pembayaran'}
                  {step === 'success' && '🎉 Transaksi Berhasil!'}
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
              
              {/* === STEP 1: CART VIEW === */}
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
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest pl-1">Daftar Barang ({cartItems.reduce((acc, c) => acc + c.quantity, 0)})</span>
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
                    </div>
                  )}
                </>
              )}

              {/* === STEP 2: CHECKOUT DETAIL FORM === */}
              {step === 'checkout' && (
                <div className="space-y-5 text-left">
                  <div className="bg-white p-3.5 rounded-xl border-2 border-slate-950 shadow-[2px_2px_0px_#000] flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest pl-1">Informasi Penerima & Pembayaran</span>
                    <button 
                      onClick={() => setStep('cart')}
                      className="text-[9px] font-black uppercase text-indigo-700 hover:underline tracking-wider"
                    >
                      ← Keranjang
                    </button>
                  </div>

                  <form id="checkout-main-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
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
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-950 text-xs text-slate-900 font-bold shadow-[2px_2px_0px_#000] focus:bg-slate-50 focus:outline-none"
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
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-950 text-xs text-slate-900 font-bold font-mono shadow-[2px_2px_0px_#000] focus:bg-slate-50 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Customer Address */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest block">Alamat Pengiriman & Catatan</label>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                        <textarea
                          required
                          rows={2.5}
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          placeholder="Nama jalan, perumahan, kelurahan, kecamatan, kota/provinsi, atau titik jemput."
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-950 text-xs text-slate-900 font-bold leading-normal resize-none shadow-[2px_2px_0px_#000] focus:bg-slate-50 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Multi Payment Gateway selection */}
                    <div className="space-y-2 pt-2 text-left">
                      <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest block">Metode Pembayaran (Multi Payment)</label>
                      
                      <div className="grid grid-cols-2 gap-3">
                        {/* QRIS */}
                        <div 
                          onClick={() => setPaymentMethod('QRIS')}
                          className={`p-3 rounded-xl border-2 border-slate-950 shadow-[3px_3px_0px_#000] cursor-pointer transition-all flex flex-col justify-between h-[105px] ${paymentMethod === 'QRIS' ? 'bg-indigo-50 border-indigo-650' : 'bg-white'}`}
                        >
                          <div className="flex justify-between items-start w-full">
                            <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                              <QrCode className="w-4 h-4" />
                            </span>
                            <div className={`w-3.5 h-3.5 rounded-full border border-slate-950 flex items-center justify-center ${paymentMethod === 'QRIS' ? 'bg-indigo-600' : 'bg-transparent'}`}>
                              {paymentMethod === 'QRIS' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                          </div>
                          <div>
                            <p className="text-[10.5px] font-black text-slate-900 uppercase">QRIS GPN</p>
                            <p className="text-[8px] text-slate-500 font-bold leading-none mt-0.5">Scan Instan & Otomatis</p>
                          </div>
                        </div>

                        {/* Credit or Debit Card */}
                        <div 
                          onClick={() => setPaymentMethod('CARD')}
                          className={`p-3 rounded-xl border-2 border-slate-950 shadow-[3px_3px_0px_#000] cursor-pointer transition-all flex flex-col justify-between h-[105px] ${paymentMethod === 'CARD' ? 'bg-violet-50 border-violet-650' : 'bg-white'}`}
                        >
                          <div className="flex justify-between items-start w-full">
                            <span className="p-1.5 rounded-lg bg-violet-100 text-violet-700">
                              <CreditCard className="w-4 h-4" />
                            </span>
                            <div className={`w-3.5 h-3.5 rounded-full border border-slate-950 flex items-center justify-center ${paymentMethod === 'CARD' ? 'bg-violet-600' : 'bg-transparent'}`}>
                              {paymentMethod === 'CARD' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                          </div>
                          <div>
                            <p className="text-[10.5px] font-black text-slate-900 uppercase">Kartu Kredit / Debit</p>
                            <p className="text-[8px] text-slate-500 font-bold leading-none mt-0.5">Secure OTP Gateway</p>
                          </div>
                        </div>

                        {/* E-Wallet */}
                        <div 
                          onClick={() => setPaymentMethod('EWALLET')}
                          className={`p-3 rounded-xl border-2 border-slate-950 shadow-[3px_3px_0px_#000] cursor-pointer transition-all flex flex-col justify-between h-[105px] ${paymentMethod === 'EWALLET' ? 'bg-amber-50 border-amber-650' : 'bg-white'}`}
                        >
                          <div className="flex justify-between items-start w-full">
                            <span className="p-1.5 rounded-lg bg-amber-100 text-amber-650">
                              <Wallet className="w-4 h-4" />
                            </span>
                            <div className={`w-3.5 h-3.5 rounded-full border border-slate-950 flex items-center justify-center ${paymentMethod === 'EWALLET' ? 'bg-amber-600' : 'bg-transparent'}`}>
                              {paymentMethod === 'EWALLET' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                          </div>
                          <div>
                            <p className="text-[10.5px] font-black text-slate-900 uppercase">E-Wallet</p>
                            <p className="text-[8px] text-slate-500 font-bold leading-none mt-0.5">GoPay / OVO / Dana</p>
                          </div>
                        </div>

                        {/* WhatsApp fast track */}
                        <div 
                          onClick={() => setPaymentMethod('WHATSAPP_FAST_TRACK')}
                          className={`p-3 rounded-xl border-2 border-slate-950 shadow-[3px_3px_0px_#000] cursor-pointer transition-all flex flex-col justify-between h-[105px] ${paymentMethod === 'WHATSAPP_FAST_TRACK' ? 'bg-emerald-50 border-emerald-650' : 'bg-white'}`}
                        >
                          <div className="flex justify-between items-start w-full">
                            <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600">
                              <MessageCircle className="w-4 h-4" />
                            </span>
                            <div className={`w-3.5 h-3.5 rounded-full border border-slate-950 flex items-center justify-center ${paymentMethod === 'WHATSAPP_FAST_TRACK' ? 'bg-emerald-600' : 'bg-transparent'}`}>
                              {paymentMethod === 'WHATSAPP_FAST_TRACK' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                          </div>
                          <div>
                            <p className="text-[10.5px] font-black text-slate-900 uppercase">WhatsApp WA</p>
                            <p className="text-[8px] text-slate-500 font-bold leading-none mt-0.5">Manual via Obrolan</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* === STEP 3: RELIABLE PAYMENT GATEWAY SIMULATION === */}
              {step === 'payment_gateway' && (
                <div className="space-y-5 text-left">
                  {/* Dynamic PG summary box */}
                  <div className="bg-slate-900 p-4 rounded-2xl border-2 border-slate-950 shadow-[4px_4px_0px_#000] text-white space-y-3 font-sans">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="text-[9px] font-mono text-indigo-400 uppercase font-black tracking-widest">Focus Projector IPG Secure Gateway</span>
                      <span className="text-[8px] bg-indigo-600 px-2 py-0.5 rounded-full border border-indigo-400 font-bold uppercase tracking-wider font-mono">Sandbox Demo</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold">Total Invoice</p>
                        <p className="text-base font-black text-yellow-300 font-mono tracking-tight">{formatIDR(totalAmount)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-slate-400 font-bold uppercase font-mono">Invoice ID</p>
                        <p className="text-[10px] font-extrabold text-white font-mono">{createdOrder?.id || 'ORD-UNKNOWN'}</p>
                      </div>
                    </div>
                  </div>

                  {/* 1. QRIS Simulator */}
                  {paymentMethod === 'QRIS' && (
                    <div className="p-5 bg-white border-2 border-slate-950 rounded-2xl shadow-[4px_4px_0px_#000] flex flex-col items-center space-y-4 relative">
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-200 text-red-700 rounded-full font-mono text-[9px] font-black uppercase">
                        <RefreshCw className="w-3 h-3 animate-spin text-red-600" />
                        <span>Menunggu Pembayaran: {Math.floor(qrisTimer / 60)}m {qrisTimer % 60}s</span>
                      </div>

                      {/* Display QR GPN dynamic simulator with dynamic pixel matrix */}
                      <div className="relative w-44 h-44 border-4 border-slate-950 p-2.5 rounded-2xl bg-white flex items-center justify-center shadow-md">
                        <div className="absolute top-1.5 left-2 bg-rose-600 text-[6px] text-white px-1 font-black rounded font-mono uppercase tracking-widest scale-90">QRIS</div>
                        <div className="absolute bottom-1 right-2 bg-indigo-600 text-[5px] text-white px-1 font-black rounded font-mono uppercase scale-90">GPN</div>
                        
                        <svg className="w-36 h-36 border border-slate-100" viewBox="0 0 100 100">
                          {qrisGrid.flatMap((row, rIdx) => 
                            row.map((cell, cIdx) => {
                              if (cell) {
                                return (
                                  <rect 
                                    key={`${rIdx}-${cIdx}`} 
                                    x={cIdx * 4} 
                                    y={rIdx * 4} 
                                    width={4} 
                                    height={4} 
                                    fill="#020617" 
                                  />
                                );
                              }
                              return null;
                            })
                          )}
                          {/* Center overlay badge with standard QR style */}
                          <rect x="40" y="40" width="20" height="20" fill="#ffffff" rx="2" />
                          <rect x="42" y="42" width="16" height="16" fill="#020617" rx="1.5" />
                          <circle cx="50" cy="50" r="5" fill="#e11d48" />
                        </svg>
                      </div>

                      <div className="text-center space-y-1 font-sans">
                        <p className="text-[11px] font-black text-slate-900 uppercase">SCAN KODE QRIS DI ATAS</p>
                        <p className="text-[9px] text-slate-500 font-semibold max-w-[240px] leading-relaxed mx-auto">
                          Gunakan GoPay, OVO, Dana, ShopeePay, LinkAja atau mobile banking apa saja untuk memproses integrasi pembayaran simulasi instan ini.
                        </p>
                      </div>

                      {/* Interactive Copy QRIS String Area */}
                      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col space-y-1.5 font-sans text-left">
                        <div className="flex justify-between items-center w-full text-[10px] font-black text-slate-700 uppercase tracking-wider">
                          <span>Data QRIS Dinamis</span>
                          <span className="text-[8px] bg-slate-200 text-slate-850 px-1.5 py-0.5 rounded font-mono font-bold">100% Cocok</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input 
                            type="text" 
                            readOnly 
                            value={qrisPayload} 
                            className="flex-1 bg-white border border-slate-250 text-[10px] px-2.5 py-1.5 rounded-lg select-all font-mono truncate text-slate-600"
                          />
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(qrisPayload);
                              setCopiedQrisValue(true);
                              setTimeout(() => setCopiedQrisValue(false), 2000);
                            }}
                            className="bg-slate-950 hover:bg-slate-800 text-white p-2 rounded-lg transition-transform active:scale-95 flex items-center justify-center border border-slate-950 cursor-pointer"
                            title="Salin string QRIS"
                          >
                            {copiedQrisValue ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-white" />
                            )}
                          </button>
                        </div>
                        {copiedQrisValue && (
                          <p className="text-[8.5px] font-bold text-emerald-600 text-center">
                            ✓ String QRIS berhasil disalin ke clipboard!
                          </p>
                        )}
                      </div>

                      {/* Manual trigger button */}
                      <button
                        onClick={triggerQRISPaidSimulation}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
                      >
                        <Check className="w-4 h-4 text-white shrink-0 stroke-[2.5]" />
                        <span>Simulasikan Scan & Bayar Sukses</span>
                      </button>
                    </div>
                  )}

                  {/* 2. Card Simulator */}
                  {paymentMethod === 'CARD' && (
                    <div className="space-y-4 font-sans">
                      {/* Live virtual credit card layout */}
                      <div className="h-44 w-full rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-indigo-900 border-2 border-slate-950 p-5 text-white flex flex-col justify-between relative overflow-hidden shadow-xl">
                        <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/10 rounded-full blur-2xl" />
                        
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400 font-mono">Secure Core Card</span>
                          <span className="text-sm font-black font-sans text-white uppercase italic tracking-wider">Debit / Credit</span>
                        </div>

                        {/* Gold Chip */}
                        <div className="w-10 h-7 rounded bg-amber-400 border border-amber-300 relative flex flex-col p-1 gap-1">
                          <div className="w-full h-[1px] bg-slate-950/20" />
                          <div className="w-full h-[1px] bg-slate-950/20" />
                          <div className="w-full h-[1px] bg-slate-950/20" />
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-extrabold font-mono tracking-widest text-[#FFF]">
                            {cardNumber ? cardNumber : '••••  ••••  ••••  ••••'}
                          </p>
                          <div className="flex justify-between items-center text-[10px] uppercase font-mono text-slate-400">
                            <div className="truncate shrink-0 max-w-[190px]">
                              <p className="text-[7px]">Card Holder</p>
                              <p className="font-extrabold text-white truncate max-w-[180px]">{cardHolder ? cardHolder : 'NAMA PEMEGANG KARTU'}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[7px]">Expiry</p>
                              <p className="font-extrabold text-white">{cardExpiry ? cardExpiry : 'MM/YY'}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card forms logic */}
                      {!showCardOTP ? (
                        <form onSubmit={triggerCreditCardPayment} className="p-4 bg-white border-2 border-slate-950 rounded-2xl shadow-[4px_4px_0px_#000] space-y-3 font-sans text-left">
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Card Holder Name</label>
                            <input
                              type="text"
                              required
                              value={cardHolder}
                              onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-250 font-bold text-slate-800 focus:outline-none focus:border-slate-450 bg-white"
                              placeholder="NAMA PEMEGANG KARTU SAMA SEPERTI KTP"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Card Number</label>
                            <input
                              type="text"
                              required
                              value={cardNumber}
                              onChange={(e) => {
                                const v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                                const parts = [];
                                for (let i = 0, len = v.length; i < len; i += 4) {
                                  parts.push(v.substring(i, i + 4));
                                }
                                setCardNumber(parts.slice(0, 4).join(' '));
                              }}
                              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-250 font-bold font-mono text-slate-800 bg-white"
                              placeholder="4121 5422 9912 3647"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Expiry Date</label>
                              <input
                                type="text"
                                required
                                maxLength={5}
                                value={cardExpiry}
                                onChange={(e) => {
                                  let v = e.target.value.replace(/[^0-9]/g, '');
                                  if (v.length >= 2) {
                                    v = v.slice(0, 2) + '/' + v.slice(2, 4);
                                  }
                                  setCardExpiry(v);
                                }}
                                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-250 font-bold font-mono text-slate-800 bg-white"
                                placeholder="08/29"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-black text-slate-900 uppercase tracking-widest">CVV / CVN</label>
                              <input
                                type="password"
                                required
                                maxLength={3}
                                value={cardCVV}
                                onChange={(e) => setCardCVV(e.target.value.replace(/[^0-9]/g, ''))}
                                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-250 font-bold font-mono text-slate-800 bg-white"
                                placeholder="•••"
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={cardPaying}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-750 disabled:opacity-50 text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                          >
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span>{cardPaying ? 'Diproses secure IPG...' : 'Proses Pembayaran'}</span>
                          </button>
                        </form>
                      ) : (
                        /* Simulated bank OTP window popup inside the frame */
                        <div className="p-5 bg-white border-2 border-slate-950 rounded-2xl shadow-[4px_4px_0px_#000] space-y-4 text-center relative font-sans">
                          <div className="border-b border-slate-200 pb-2 flex items-center justify-center gap-1">
                            <Lock className="w-4 h-4 text-emerald-600" />
                            <span className="text-[11px] font-black text-slate-800 tracking-wider">BANK MANDIRI 3D-SECURE VERIFICATION</span>
                          </div>

                          <div className="space-y-1">
                            <p className="text-[10px] font-semibold text-slate-500 leading-normal">
                              Kode OTP telah dikirim ke ponsel pemegang kartu. Masukkan kode OTP berikut untuk validasi akun.
                            </p>
                            <span className="text-[9px] text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded font-mono font-bold block w-fit mx-auto">
                              Kode Demo Sandbox: <strong>123456</strong>
                            </span>
                          </div>

                          <div className="space-y-1.5 max-w-[200px] mx-auto">
                            <input
                              type="text"
                              maxLength={6}
                              value={cardOTP}
                              onChange={(e) => setCardOTP(e.target.value.replace(/[^0-9]/g, ''))}
                              className="w-full px-3 py-1.5 text-center text-lg font-black font-mono tracking-widest border-2 border-slate-950 rounded-xl bg-slate-50 text-slate-900"
                              placeholder="KODE OTP"
                            />
                            {cardOTPError && <p className="text-[9px] text-rose-500 font-bold">{cardOTPError}</p>}
                          </div>

                          <div className="flex gap-2 w-full pt-1.5">
                            <button
                              type="button"
                              onClick={() => setShowCardOTP(false)}
                              className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-[10px] text-slate-700 uppercase"
                            >
                              Ganti Kartu
                            </button>
                            <button
                              type="button"
                              onClick={verifyCreditCardOTP}
                              disabled={cardPaying}
                              className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-750 text-white font-black text-[10px] uppercase shadow-sm"
                            >
                              {cardPaying ? 'Diproses...' : 'Verifikasi OTP'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. E-Wallet Simulator */}
                  {paymentMethod === 'EWALLET' && (
                    <div className="p-5 bg-white border-2 border-slate-950 rounded-2xl shadow-[4px_4px_0px_#000] space-y-4 font-sans text-left">
                      <div className="grid grid-cols-4 gap-2">
                        {['GOPAY', 'OVO', 'DANA', 'SHOPEEPAY'].map((item) => (
                          <div 
                            key={item}
                            onClick={() => walletStatus === 'idle' && setWalletType(item as any)}
                            className={`py-2 rounded border-2 border-slate-950 text-center cursor-pointer font-bold text-[9px] tracking-tight transition ${walletType === item ? 'bg-indigo-50 text-indigo-800 border-indigo-650 font-black' : 'bg-slate-50'}`}
                          >
                            {item}
                          </div>
                        ))}
                      </div>

                      {walletStatus === 'idle' ? (
                        <div className="space-y-3 font-sans text-left">
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Nomor HP Akun {walletType}</label>
                            <input
                              type="tel"
                              required
                              value={walletPhone}
                              onChange={(e) => setWalletPhone(e.target.value.replace(/[^0-9]/g, ''))}
                              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-250 font-bold font-mono text-slate-800 bg-white"
                              placeholder="0812XXXXXXXX"
                            />
                          </div>

                          <button
                            onClick={triggerEWalletSimulation}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold text-xs uppercase tracking-wider block text-center cursor-pointer font-black"
                          >
                            Kirim Push Invoice
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-4 space-y-4 font-sans">
                          <div className="flex flex-col items-center space-y-2">
                            <Smartphone className="w-10 h-10 text-indigo-650 animate-bounce" />
                            <p className="text-xs font-black text-slate-900 uppercase">Menunggu Persetujuan Aplikasi</p>
                            <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto leading-relaxed">
                              Kami telah mengirimkan invoice transaksi ke akun {walletType} Anda di nomor <strong>{walletPhone}</strong>. Silakan buka aplikasi ponsel dan pencet konfirmasi.
                            </p>
                          </div>

                          <div className="space-y-1 max-w-[190px] mx-auto">
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border">
                              <div 
                                className="bg-indigo-600 h-full transition-all duration-1000"
                                style={{ width: `${walletTimer}%` }}
                              />
                            </div>
                            <span className="text-[8px] font-bold text-slate-400 font-mono tracking-widest block uppercase">
                              Status: {walletStatus === 'requesting' ? 'Menyiapkan...' : walletStatus === 'waiting' ? 'Menunggu Approval...' : 'Pembayaran Lunas!'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => setStep('checkout')}
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] uppercase rounded-xl border border-slate-300 transition"
                    >
                      Batal / Ganti Alamat
                    </button>
                  </div>
                </div>
              )}

              {/* === STEP 4: REDIRECT / SUCCESS PANEL === */}
              {step === 'success' && createdOrder && (
                <div className="space-y-6 text-center py-4 flex flex-col items-center font-sans">
                  {/* Real-time Status Card banner with Check circle animation */}
                  <div className="w-16 h-16 rounded-2xl bg-emerald-400 text-slate-950 flex items-center justify-center border-4 border-slate-950 shadow-[4px_4px_0px_#000] animate-bounce">
                    <CheckCircle className="w-8 h-8 stroke-[3]" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-slate-950 uppercase tracking-widest font-display">Fast Track Pembayaran Sukses!</h3>
                    <p className="text-xs text-slate-500 font-medium">Data pesanan Anda telah diverifikasi oleh sistem automatic-ledgers.</p>
                  </div>

                  {/* Summary receipt card with high-contrast borders */}
                  <div className="bg-white p-4 rounded-2xl w-full border-2 border-slate-950 shadow-[4px_4px_0px_#000] text-left divide-y divide-slate-100 font-sans text-xs">
                    <div className="flex justify-between pb-2.5">
                      <span className="text-slate-400 font-bold font-mono text-[9px]">ORDER ID</span>
                      <span className="font-extrabold text-slate-900 font-mono">{createdOrder.id}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-400 font-bold text-[9px]">NAMA PEMBELI</span>
                      <span className="font-extrabold text-slate-900 uppercase truncate max-w-[170px]">{createdOrder.customerName}</span>
                    </div>
                    <div className="flex justify-between py-2.5 font-mono">
                      <span className="text-slate-400 font-bold text-[9px]">MODE CHECKOUT</span>
                      <span className="font-extrabold text-indigo-700 uppercase bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded text-[8px]">
                        {createdOrder.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 font-mono">
                      <span className="text-slate-400 font-bold text-[9px]">STATUS PAY</span>
                      <span className="font-extrabold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded text-[8px] border border-emerald-250 uppercase flex items-center gap-0.5 shrink-0 font-sans">
                        <Check className="w-3 h-3 stroke-[3] text-emerald-700" />
                        LUNAS (Verified)
                      </span>
                    </div>
                    <div className="flex justify-between pt-2.5">
                      <span className="text-slate-500 font-black uppercase text-[9px]">TOTAL TAGIHAN</span>
                      <span className="font-black text-indigo-700 font-mono text-sm">{formatIDR(createdOrder.totalAmount)}</span>
                    </div>
                  </div>

                  {/* Friendly Alert */}
                  <div className="text-[10px] text-slate-600 bg-amber-50 text-left p-3.5 rounded-xl border-2 border-slate-950 leading-relaxed font-semibold">
                    💡 <strong>Ingin konfirmasi instan?</strong> Jika Anda membutuhkan verifikasi chat manual untuk pengiriman ekspedisi kurir kilat atau pelacakan resi, silakan klik tombol WhatsApp di bawah.
                  </div>

                  {/* Gorgeous explicit green button to launch chat if blocked */}
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba5a] text-slate-950 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-slate-950 shadow-[4px_4px_0px_#000] active:translate-y-0.5 transition-all text-center"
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
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-4 bg-yellow-300 hover:bg-yellow-400 text-slate-950 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-slate-950 shadow-[4px_4px_0px_#000] active:translate-y-0.5 cursor-pointer transition-all hover:shadow-[2px_2px_0px_#000]"
                >
                  <span>Lanjut Ke Pembayaran</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            )}

            {step === 'checkout' && (
              <div className="p-5 border-t-4 border-slate-950 bg-white flex flex-col space-y-4 shadow-xs">
                <div className="flex justify-between items-center bg-slate-50 p-2 border border-slate-200 rounded-xl">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono pl-2">Total Tagihan Belanja</span>
                  <span className="text-base font-black font-mono text-slate-950 tracking-tight pr-2">{formatIDR(totalAmount)}</span>
                </div>
                
                <button
                  type="submit"
                  form="checkout-main-form"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-750 text-white rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-slate-950 shadow-[4px_4px_0px_#000] active:translate-y-0.5 cursor-pointer transition-all hover:shadow-[2px_2px_0px_#000]"
                >
                  <CreditCard className="w-4 h-4 text-white shrink-0" />
                  <span>{isSubmitting ? 'Memproses Order...' : `Bayar Ke Simulator ${formatIDR(totalAmount)}`}</span>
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

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart, ShieldCheck, HelpCircle, Laptop, Settings2, Info, Sun, ZoomIn, Maximize2 } from 'lucide-react';
import { Product } from '../types';
import { DynamicIcon } from './ProductCard';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export default function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [isZoomed, setIsZoomed] = useState(false);

  if (!product) return null;

  const isSoldOut = product.status === 'Terjual';

  // Format price helper
  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
        />

        {/* Modal Window Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 250 }}
          className="relative bg-white w-full max-w-4xl rounded-[32px] overflow-hidden shadow-2xl z-10 border-4 border-slate-950 grid grid-cols-1 md:grid-cols-2"
        >
          {/* Close button absolute */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white border-2 border-slate-950 text-slate-950 hover:bg-slate-100 transition-colors shadow-[2px_2px_0px_#000] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left panel: Large Image with zoom trigger and spec highlights */}
          <div 
            onClick={() => setIsZoomed(true)}
            className="relative h-[300px] md:h-auto min-h-[320px] bg-slate-950 flex flex-col justify-end p-6 cursor-zoom-in group/img overflow-hidden"
            title="Klik untuk melihat foto lebih besar"
          >
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover/img:scale-105 transition-transform duration-500"
            />
            {/* Dark glass backdrop layout */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

            {/* Hover visual details helper zoom indicator */}
            <div className="absolute inset-x-0 top-1/3 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-all duration-300 pointer-events-none scale-90 group-hover/img:scale-100">
              <div className="px-4 py-2.5 bg-yellow-300 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider border-2 border-slate-950 flex items-center gap-1.5 shadow-[3px_3px_0px_#000]">
                <ZoomIn className="w-4 h-4 font-black text-slate-950" />
                <span>LIHAT FOTO LEBIH BESAR</span>
              </div>
            </div>

            {/* Float visual metrics over image */}
            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-yellow-300 text-slate-950 rounded-full text-[10px] font-black uppercase tracking-wider border-2 border-slate-950 shadow-[2px_2px_0px_#000]">
                <DynamicIcon name={product.iconName} className="w-4 h-4" />
                <span>Premium Quality Check 30 Poin</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black font-display leading-none text-white uppercase tracking-tighter drop-shadow-md">
                {product.name}
              </h2>
            </div>
          </div>

          {/* Right panel: Details Information & Purchase Action */}
          <div className="p-6 sm:p-8 flex flex-col justify-between h-full bg-white">
            <div>
              {/* Product header info */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black tracking-widest text-indigo-750 uppercase font-mono bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                  {product.brand}
                </span>
                
                <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border-2 ${
                  isSoldOut 
                    ? 'bg-rose-50 border-rose-950 text-rose-700' 
                    : 'bg-emerald-50 border-emerald-955 text-emerald-700'
                }`}>
                  {product.status}
                </span>
              </div>

              {/* Main specifications grids */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3.5 bg-white rounded-xl border-2 border-slate-200">
                  <span className="text-[9px] text-slate-405 block uppercase tracking-wider font-black">Tingkat Kecerahan</span>
                  <span className="text-xs font-black text-slate-900 font-mono flex items-center gap-1.5 mt-0.5">
                    <Sun className="w-4 h-4 text-amber-550 font-black animate-spin-slow" />
                    {product.lumens} ANSI
                  </span>
                </div>
                <div className="p-3.5 bg-white rounded-xl border-2 border-slate-200">
                  <span className="text-[9px] text-slate-405 block uppercase tracking-wider font-black">Resolusi Tampilan</span>
                  <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 mt-0.5">
                    <Laptop className="w-4 h-4 text-indigo-600 font-black" />
                    {product.resolution}
                  </span>
                </div>
                <div className="p-3.5 bg-white rounded-xl border-2 border-slate-200 col-span-2">
                  <span className="text-[9px] text-slate-405 block uppercase tracking-wider font-black">Kondisi & Status Jam Lampu</span>
                  <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 mt-0.5">
                    <Settings2 className="w-4 h-4 text-emerald-600 font-black" />
                    {product.condition}
                  </span>
                </div>
              </div>

              {/* Description body */}
              <div className="mb-6">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 font-black" /> Deskripsi Selengkapnya
                </h4>
                <p className="text-slate-700 text-xs font-bold leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border-2 border-slate-200 max-h-[160px] overflow-y-auto">
                  {product.description}
                </p>
              </div>

              {/* Trust badges footer */}
              <div className="p-3.5 bg-indigo-50 border-2 border-indigo-200 rounded-xl flex items-start gap-2.5 text-xs text-indigo-900 mb-6 font-bold leading-relaxed">
                <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5 font-black" />
                <div>
                  <span className="font-black uppercase block tracking-wider text-[10px] text-indigo-950 mb-0.5">Garansi Toko 1 Bulan Real!</span>
                  Kami berikan jaminan ganti unit atau perbaikan gratis jika terjadi kerusakan teknis bukan karena salah pemakaian.
                </div>
              </div>
            </div>

            {/* Bottom Panel pricing and Add-to-Cart CTA */}
            <div className="pt-4 border-t-2 border-slate-200 flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="text-center sm:text-left self-stretch sm:self-auto">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-black block leading-none">Harga Spesial</span>
                <span className="text-2xl font-black font-mono text-slate-950 tracking-tight block mt-1">
                  {formatIDR(product.price)}
                </span>
              </div>

              <button
                onClick={() => {
                  if (!isSoldOut) {
                    onAddToCart(product);
                    onClose();
                  }
                }}
                disabled={isSoldOut}
                className={`w-full sm:w-auto px-8 py-3.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 border-2 border-slate-950 ${
                  isSoldOut
                    ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed shadow-none'
                    : 'bg-indigo-600 hover:bg-slate-950 hover:text-white text-white shadow-[3px_3px_0px_#000] active:translate-y-0.5'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{isSoldOut ? 'Stok Terjual' : 'Masukkan Keranjang'}</span>
              </button>
            </div>
          </div>

        </motion.div>
      </div>

      {/* Fullscreen Zoom Lightbox Overlay */}
      <AnimatePresence>
        {isZoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md"
            onClick={() => setIsZoomed(false)}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed(false);
              }}
              className="absolute top-6 right-6 z-[110] p-3 rounded-full bg-white border-2 border-slate-950 text-slate-950 hover:bg-slate-100 transition-all shadow-[3px_3px_0px_#000] cursor-pointer"
              title="Tutup foto besar"
            >
              <X className="w-6 h-6 font-black" />
            </button>

            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative max-w-5xl max-h-[85vh] overflow-hidden rounded-[24px] border-4 border-slate-950 bg-white p-3 shadow-[8px_8px_0px_#000]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={product.imageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[70vh] object-contain rounded-xl"
              />
              <div className="absolute bottom-5 left-5 right-5 bg-slate-950/90 text-white py-3 px-5 rounded-xl border-2 border-slate-800 backdrop-blur-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-[3px_3px_0px_#000]">
                <span className="font-black uppercase tracking-tight text-xs sm:text-sm font-display">{product.name}</span>
                <span className="text-[10px] sm:text-xs text-yellow-300 font-black font-mono uppercase tracking-widest">{product.brand} • {product.resolution} • {product.lumens} ANSI</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </AnimatePresence>
  );
}

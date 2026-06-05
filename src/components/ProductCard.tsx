import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  onSelect: (product: Product) => void;
}

// Convert string like "Tv" to Lucide Icon dynamically
export function DynamicIcon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const IconComponent = (Icons as any)[name];
  if (!IconComponent) {
    return <Icons.Sparkles className={className} />;
  }
  return <IconComponent className={className} />;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  // Format price helper
  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const isSoldOut = product.status === 'Terjual';

  return (
    <motion.div
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      onClick={() => onSelect(product)}
      className="group cursor-pointer bg-white rounded-[32px] overflow-hidden border-2 border-slate-950 shadow-[4px_4px_0px_#000] hover:shadow-[10px_10px_0px_#4f46e5] hover:border-indigo-600 transition-all duration-300 flex flex-col h-full relative"
    >
      {/* Product Image Panel */}
      <div className="relative aspect-video w-full bg-slate-100 overflow-hidden border-b-2 border-slate-950">
        <img
          src={product.imageUrl || 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=400&q=80'}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 absolute inset-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-80" />
        
        {/* Absolute indicators */}
        <div className="absolute top-4 left-4 flex gap-1.5 flex-wrap">
          <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm border-2 ${
            isSoldOut 
              ? 'bg-rose-500 text-white border-slate-950 shadow-[2px_2px_0px_#000]' 
              : 'bg-emerald-500 text-white border-slate-950 shadow-[2px_2px_0px_#000]'
          }`}>
            {product.status}
          </span>
          <span className="px-2.5 py-1 text-[10px] font-black bg-yellow-300 text-slate-950 rounded-lg shadow-sm border-2 border-slate-950 font-mono tracking-wider shadow-[2px_2px_0px_#000]">
            {product.lumens} ANSI
          </span>
        </div>

        {/* Clickable Icon Button with Tooltip & Morph Transitions */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(product);
          }}
          className="absolute bottom-4 right-4 z-10 translate-y-1 group-hover:translate-y-0 transition-all duration-300 w-11 h-11 rounded-xl bg-yellow-300 hover:bg-cyan-300 text-slate-950 flex items-center justify-center border-2 border-slate-950 shadow-[3px_3px_0px_#000] active:translate-y-0.5 hover:scale-110 cursor-pointer group/icon"
          title="Klik untuk lihat foto besar & detail proyektor"
        >
          <div className="relative flex items-center justify-center w-full h-full">
            <DynamicIcon name={product.iconName || "Eye"} className="w-5 h-5 text-slate-950 group-hover/icon:scale-0 transition-transform duration-300" />
            <Icons.Maximize2 className="absolute w-5 h-5 text-slate-950 scale-0 group-hover/icon:scale-100 transition-transform duration-300" />
          </div>
          
          {/* Elegant Tooltip overlay */}
          <span className="absolute bottom-full right-0 mb-2 scale-0 group-hover/icon:scale-100 transition-all duration-200 origin-bottom-right bg-slate-950 text-white text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded-md border-2 border-slate-950 whitespace-nowrap shadow-[2px_2px_0px_#000]">
            LIHAT FOTO & SPEK
          </span>
        </button>
      </div>

      {/* Product Info Block */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="text-xs font-black text-indigo-600 tracking-[0.15em] uppercase font-mono">
            {product.brand}
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors duration-250 line-clamp-2 uppercase tracking-tight">
            {product.name}
          </h3>
          
          <p className="text-slate-500 text-xs font-extrabold uppercase tracking-wider mb-2">
            3LCD Tech • {product.resolution} • {product.condition}
          </p>

          <p className="text-xs text-slate-605 line-clamp-2 pt-1 font-bold leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Footer info: price and detail trigger */}
        <div className="pt-4 mt-5 border-t-2 border-slate-150 flex flex-col justify-end">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Harga</span>
            <span className="text-xl font-black text-indigo-650 tracking-tight font-display">
              {formatIDR(product.price)}
            </span>
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            className="w-full py-3 bg-slate-950 hover:bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer border-2 border-slate-950 shadow-[3px_3px_0px_rgba(79,70,229,1)] hover:shadow-none active:translate-y-0.5"
          >
            Detail Produk
          </button>
        </div>
      </div>
    </motion.div>
  );
}

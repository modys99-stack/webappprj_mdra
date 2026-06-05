import { motion } from 'motion/react';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Award } from 'lucide-react';
import { ShopSettings } from '../types';

interface HeroProps {
  settings: ShopSettings;
  onExploreProducts: () => void;
}

export default function Hero({ settings, onExploreProducts }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-slate-50 text-slate-900 py-16 lg:py-24 border-b-2 border-slate-200">
      {/* Decorative colorful animated gradient beams representing projector light */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] rounded-full bg-indigo-600/10 blur-[130px] rotate-12 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[45%] h-[55%] rounded-full bg-cyan-500/10 blur-[120px] -rotate-12 pointer-events-none" />
      <div className="absolute top-[20%] right-[15%] w-[30%] h-[40%] rounded-full bg-purple-600/80 px-4 blur-[100px] opacity-10 pointer-events-none" />

      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-slate-900 text-slate-800 text-xs sm:text-sm font-black uppercase tracking-wider w-fit mx-auto lg:mx-0 shadow-[2px_2px_0px_#0f172a]"
            >
              <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
              <span>Pilihan Proyektor Seken No. 1 Berkualitas & Bergaransi</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="text-5xl sm:text-7xl lg:text-[76px] leading-[0.85] font-black text-slate-900 tracking-tighter mb-4 select-none"
            >
              VISUAL<br/>
              <span className="text-indigo-600 underline decoration-8 sm:decoration-[12px] underline-offset-4">TAJAM</span><br/>
              HARGA<br/>
              <span className="text-slate-950 font-black">TEMAN</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-slate-650 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 font-bold leading-relaxed"
            >
              Temukan koleksi proyektor seken kualitas Grade A+ teruji dan bergaransi di <span className="font-black text-indigo-600">{settings.shopName}</span>. 
              Telah lolos <span className="text-indigo-700 font-black font-mono">30+ parameter QC ketat</span>, jaminan lensa cling untuk bioskop pribadi Anda.
            </motion.p>

            {/* Solid Promo Badges */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex gap-4 max-w-md mx-auto lg:mx-0"
            >
              <div className="bg-rose-500 text-white p-4 rounded-2xl flex-1 text-center shadow-[4px_4px_0px_#0f172a] border-2 border-slate-900">
                <span className="block text-[10px] uppercase font-black tracking-wider opacity-90 mb-1">Promo</span>
                <span className="text-lg sm:text-xl font-black italic uppercase">Diskon 25%</span>
              </div>
              <div className="bg-amber-400 text-slate-900 p-4 rounded-2xl flex-1 text-center shadow-[4px_4px_0px_#0f172a] border-2 border-slate-900">
                <span className="block text-[10px] uppercase font-black tracking-wider opacity-90 mb-1">Membantu</span>
                <span className="text-lg sm:text-xl font-black italic uppercase">Cicilan 0%</span>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2"
            >
              <button
                onClick={onExploreProducts}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-black text-xs text-white bg-indigo-600 hover:bg-indigo-700 shadow-[4px_4px_0px_#0f172a] hover:shadow-[2px_2px_0px_#0f172a] transition-all duration-200 transform border-2 border-slate-900 cursor-pointer uppercase tracking-wider"
              >
                <span>Lihat Katalog Produk</span>
                <ArrowRight className="w-4 h-4 font-black" />
              </button>
              
              <a
                href="#tentang"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-black text-xs text-slate-900 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_#0f172a] hover:bg-slate-50 transition-all duration-200 uppercase tracking-wider"
              >
                Pelajari Garansi Kami
              </a>
            </motion.div>

            {/* Badges / Trust points with high contrast typography */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="grid grid-cols-3 gap-4 pt-6 border-t-2 border-slate-200 max-w-lg mx-auto lg:mx-0"
            >
              <div className="flex flex-col items-center lg:items-start">
                <span className="flex items-center text-slate-900 gap-1 font-black font-mono text-base sm:text-lg uppercase">30+ Item<ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" /></span>
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wide mt-1">QC Checklist Ketat</span>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <span className="flex items-center text-slate-905 gap-1 font-black font-mono text-base sm:text-lg uppercase">100%<Award className="w-4 h-4 text-indigo-600 shrink-0" /></span>
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wide mt-1">Seken Bergaransi</span>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <span className="flex items-center text-slate-905 gap-1 font-black font-mono text-base sm:text-lg uppercase">Gratis<Zap className="w-4 h-4 text-indigo-600 shrink-0" /></span>
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wide mt-1">Kabel HDMI & Tas*</span>
              </div>
            </motion.div>
          </div>

          {/* Hero Right Visual: Spectacular Projector Beam Effect */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-full max-w-[400px] h-[350px] sm:h-[400px] bg-slate-900 rounded-[40px] border-4 border-slate-950 shadow-[10px_10px_0px_#4f46e5] flex flex-col justify-center items-center overflow-hidden"
              id="projector-glowing-showcase"
            >
              {/* Projector Body Drawing and Lens Light Source */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-32 bg-gradient-to-b from-slate-800 to-slate-950 rounded-2xl border-2 border-slate-700 shadow-2xl flex flex-col justify-between p-4 z-20">
                <div className="flex justify-between items-center">
                  <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                  <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  </div>
                </div>
                <div className="flex justify-end relative">
                  {/* Dynamic Light Beam Lens */}
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 p-1 relative border border-slate-500 shadow-[0_0_30px_rgba(34,211,238,0.6)]">
                    <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-bold text-cyan-400 font-mono text-[10px]">
                      3LCD Tech
                    </div>
                    {/* Glowing Source */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full blur-[1px] animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Spectacular Triangular Projector Beam expanding outwards */}
              <div className="absolute top-[55%] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[180px] border-l-transparent border-r-[180px] border-r-transparent border-b-[240px] border-b-cyan-400/20 pointer-events-none origin-top blur-[4px] z-10 rotate-180 bg-gradient-to-b from-transparent via-cyan-400/10 to-indigo-500/30" />
              <div className="absolute top-[55%] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[150px] border-l-transparent border-r-[150px] border-r-transparent border-b-[220px] border-b-purple-500/20 pointer-events-none origin-top blur-[8px] z-10 rotate-180 bg-gradient-to-b from-transparent via-purple-500/10 to-pink-500/25" />
              
              {/* Floating brand tags */}
              <div className="absolute top-12 left-10 py-1 px-2.5 rounded-lg bg-slate-950 border-2 border-slate-800 font-sans text-xs font-black text-cyan-300 z-30 tracking-wider">
                Epson EB
              </div>
              <div className="absolute bottom-16 right-10 py-1 px-2.5 rounded-lg bg-slate-950 border-2 border-slate-800 font-sans text-xs font-black text-purple-300 z-30 tracking-wider">
                BenQ DLP
              </div>
              <div className="absolute bottom-12 left-12 py-1 px-2.5 rounded-lg bg-slate-950 border-2 border-slate-800 font-sans text-xs font-black text-indigo-300 z-30 tracking-wider">
                Optoma
              </div>

              {/* Status Indicator */}
              <div className="absolute top-6 right-6 flex items-center gap-2 px-3 py-1 bg-green-500/10 border-2 border-green-500/35 rounded-full text-green-400 text-xs font-black tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                <span>Ready Stock</span>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}

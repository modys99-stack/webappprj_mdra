import { motion } from 'motion/react';
import { ShieldAlert, BookOpen, Star, Sparkles, CheckCircle } from 'lucide-react';
import { ShopSettings, Article } from '../types';

interface AboutSectionProps {
  settings: ShopSettings;
  articles: Article[];
}

export default function AboutSection({ settings, articles }: AboutSectionProps) {
  return (
    <section id="tentang" className="py-20 bg-slate-50 relative overflow-hidden">
      
      {/* Decorative colored spots */}
      <div className="absolute top-[10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-violet-200/40 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-10%] w-[300px] h-[300px] rounded-full bg-cyan-200/40 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Main profile section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Section left visual banner */}
          <div className="lg:col-span-5 space-y-6">
            <div className="relative aspect-square max-w-[380px] mx-auto rounded-3xl overflow-hidden shadow-xl border border-slate-250/20 shadow-indigo-100">
              <img
                src={settings.heroPhotoUrl || "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80"}
                alt="Workshop Focus Projector"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-violet-950/80 to-transparent" />
              {/* Badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/95 rounded-2xl border border-white/40 shadow-lg backdrop-blur-xs text-slate-800 space-y-1">
                <span className="text-[10px] font-black uppercase text-violet-650 tracking-wider block font-mono">
                  {settings.establishedText || 'ESTABLISHED SINCE 2018'}
                </span>
                <span className="text-sm font-bold block">
                  {settings.aboutBadgeText || 'Focus Projector Lenteng Agung'}
                </span>
              </div>
            </div>

            {/* Key factors */}
            <div className="grid grid-cols-2 gap-4 max-w-[380px] mx-auto">
              <div className="p-3.5 rounded-2xl bg-white border border-slate-100 flex items-center gap-2.5 shadow-3xs">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <span className="text-xs font-bold text-slate-700 leading-tight">30 Item QC Pas</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-slate-100 flex items-center gap-2.5 shadow-3xs">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <span className="text-xs font-bold text-slate-700 leading-tight">Garansi Toko</span>
              </div>
            </div>
          </div>

          {/* Section right dynamic about texts */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-black text-indigo-600 uppercase tracking-[0.2em] font-mono block">Tentang Kami</span>
              <h2 className="text-3xl sm:text-5xl font-black text-slate-900 leading-none uppercase tracking-tighter">{settings.aboutTitle}</h2>
            </div>
            
            <p className="text-slate-650 text-sm leading-relaxed font-bold whitespace-pre-line">
              {settings.aboutContent}
            </p>

            {/* Values timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200/80">
              <div className="space-y-2 p-5 bg-white border border-slate-100 hover:border-indigo-100 rounded-2xl transition-all shadow-xs hover:shadow-md duration-200">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-black text-xs"><Star className="w-4 h-4" /></span>
                <h4 className="text-xs font-black text-slate-900 pt-1.5 uppercase tracking-wider">QC Bebas Tipu</h4>
                <p className="text-[11px] text-slate-500 font-bold leading-relaxed">Kami tunjukkan sisa jam lampu apa adanya tanpa manipulasi reset chip.</p>
              </div>
              <div className="space-y-2 p-5 bg-white border border-slate-100 hover:border-indigo-100 rounded-2xl transition-all shadow-xs hover:shadow-md duration-200">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-black text-xs"><ShieldAlert className="w-4 h-4" /></span>
                <h4 className="text-xs font-black text-slate-900 pt-1.5 uppercase tracking-wider">Garansi Real</h4>
                <p className="text-[11px] text-slate-500 font-bold leading-relaxed">Uang kembali atau tukar unit langsung jika ada malfunction teknis.</p>
              </div>
              <div className="space-y-2 p-5 bg-white border border-slate-100 hover:border-indigo-100 rounded-2xl transition-all shadow-xs hover:shadow-md duration-200">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-black text-xs"><Sparkles className="w-4 h-4" /></span>
                <h4 className="text-xs font-black text-slate-900 pt-1.5 uppercase tracking-wider">Konsultasi Free</h4>
                <p className="text-[11px] text-slate-500 font-bold leading-relaxed">Bawa ukuran ruangan anda, kami carikan lensa throw ratio yang pas.</p>
              </div>
            </div>
          </div>

        </div>

        {/* Dynamic Articles Showcase list */}
        {articles.length > 0 && (
          <div className="space-y-10 pt-12 border-t-2 border-slate-200">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-full font-black text-[10px] uppercase font-mono tracking-wider border border-indigo-100/60 shadow-xs">
                <BookOpen className="w-3.5 h-3.5" /> Edukasi Proyektor
              </div>
              <h3 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">Panduan & Tips Seputar Proyektor</h3>
              <p className="text-xs text-slate-500 max-w-xl mx-auto font-bold uppercase tracking-wider">Pelajari tips merawat lensa, sisa pemakaian lampu, hingga cara merancang nobar kafe yang ramai pelanggan.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {articles.map((art) => (
                <div 
                  key={art.id}
                  className="bg-white rounded-[24px] border border-slate-100/90 hover:border-indigo-100 p-6 flex flex-col sm:flex-row gap-6 hover:shadow-xl transition-all duration-300 relative group/article"
                >
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="w-full sm:w-[140px] h-[140px] rounded-xl object-cover shrink-0 border border-slate-100 shadow-3xs group-hover/article:scale-103 transition-transform duration-350"
                  />
                  <div className="space-y-2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                        {art.category}
                      </span>
                      <h4 className="text-base font-black text-slate-900 line-clamp-2 leading-tight uppercase tracking-tight pt-1.5 font-display">
                        {art.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-3 pt-1 font-semibold leading-relaxed">
                        {art.content}
                      </p>
                    </div>
                    
                    {/* Read more simulated or full read modal placeholder */}
                    <div className="text-[11px] font-black text-indigo-650 hover:underline inline-flex items-center gap-1 cursor-pointer uppercase tracking-wider">
                      Baca panduan aslinya &rarr;
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

import { useState } from 'react';
import { Play, Sparkles, Video as VideoIcon, Tv, Image as ImageIcon } from 'lucide-react';
import { Video } from '../types';

interface VideosSectionProps {
  videos: Video[];
}

export default function VideosSection({ videos }: VideosSectionProps) {
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);

  // Gallery item mock photos representing projector in actions
  const GALLERY_PHOTOS = [
    { url: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=600&q=80', title: 'Home Cinema setup 120 inci jernih.' },
    { url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80', title: 'Sorotan warna 3LCD tajam pada backdrop hitam.' },
    { url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80', title: 'Nonton bareng (Nobar) ramai pelanggan di kafe outdoor.' },
    { url: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=600&q=80', title: 'Presentasi rapat tajam benderang di ruang konferensi.' }
  ];

  return (
    <section id="galeri" className="py-20 bg-slate-950 text-white relative overflow-hidden border-b-2 border-slate-950">
      
      {/* Lights background effects */}
      <div className="absolute top-[20%] right-[-10%] w-[300px] h-[300px] rounded-full bg-indigo-500/10 blur-[80px]" />
      <div className="absolute bottom-[10%] left-[-10%] w-[300px] h-[300px] rounded-full bg-purple-500/10 blur-[100px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Gallery Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 border border-slate-850/80 text-indigo-400 rounded-full font-black text-[10px] uppercase font-mono tracking-wider shadow-xs">
            <ImageIcon className="w-3.5 h-3.5" /> Galeri Produk & Demo
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase leading-none">Galeri Photo & Video Unboxing</h2>
          <p className="text-xs text-slate-400 max-w-xl mx-auto font-bold uppercase tracking-wider">Saksikan sendiri demo pancaran warna proyektor seken pilihan kami dalam ruang gelap maupun kondisi lampu menyala.</p>
        </div>

        {/* Dynamic Videos Showcase Grid */}
        {videos.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-4">
              <VideoIcon className="w-5 h-5 text-indigo-400" />
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300">Video Demo & Ulasan</h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Active Video Player Screen */}
              <div className="lg:col-span-8 space-y-4">
                <div className="aspect-video w-full rounded-[32px] bg-slate-950 overflow-hidden border border-slate-800/80 shadow-2xl shadow-indigo-500/10 relative session-container">
                  <iframe
                    src={activeVideo ? activeVideo.videoUrl : videos[0].videoUrl}
                    title={activeVideo ? activeVideo.title : videos[0].title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-850 space-y-2">
                  <h4 className="text-lg font-black text-indigo-300 uppercase tracking-tight">
                    {activeVideo ? activeVideo.title : videos[0].title}
                  </h4>
                  <p className="text-xs text-slate-400 font-bold leading-relaxed">
                    {activeVideo ? activeVideo.description : videos[0].description}
                  </p>
                </div>
              </div>

              {/* Video playlist selection */}
              <div className="lg:col-span-4 space-y-3 max-h-[460px] overflow-y-auto pr-2">
                <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block">Silahkan Pilih Video Demo:</span>
                
                {videos.map((vid) => {
                  const isActive = activeVideo ? activeVideo.id === vid.id : videos[0].id === vid.id;
                  return (
                    <div
                      key={vid.id}
                      onClick={() => setActiveVideo(vid)}
                      className={`p-4 rounded-2xl border transition duration-200 cursor-pointer flex gap-4 items-center ${
                        isActive
                          ? 'bg-indigo-650/15 border-indigo-550 shadow-md shadow-indigo-500/5'
                          : 'bg-slate-900/40 border-slate-850/60 hover:border-slate-800'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                        isActive ? 'bg-indigo-600 text-white animate-pulse' : 'bg-slate-800/85 text-gray-400'
                      }`}>
                        <Play className="w-5 h-5 fill-current" />
                      </div>
                      <div className="space-y-0.5 text-left min-w-0">
                        <h5 className="text-xs font-black text-gray-100 truncate uppercase tracking-wider">{vid.title}</h5>
                        <p className="text-[10px] text-gray-400 truncate font-semibold">{vid.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        )}

        {/* Scenic Photo Grid representing Projector Projections */}
        <div className="space-y-6 pt-10 border-t border-slate-900/80">
          <div className="flex items-center gap-2 pb-3">
            <ImageIcon className="w-5 h-5 text-indigo-400" />
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300">Galeri Hasil Tembakan Proyektor (Real Shoot)</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {GALLERY_PHOTOS.map((photo, index) => (
              <div
                key={index}
                className="group relative rounded-[20px] overflow-hidden aspect-video border border-slate-850 shadow-lg cursor-zoom-in"
              >
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-90" />
                <div className="absolute bottom-4 left-4 right-4 text-left space-y-0.5">
                  <span className="text-[9px] font-mono font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-indigo-455 animate-spin-slow" /> Shoot {index + 1}
                  </span>
                  <p className="text-[11px] font-bold text-slate-200 line-clamp-1">{photo.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

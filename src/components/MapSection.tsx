import { MapPin, Phone, Mail, Clock, Navigation } from 'lucide-react';
import { ShopSettings } from '../types';

interface MapSectionProps {
  settings: ShopSettings;
}

export default function MapSection({ settings }: MapSectionProps) {
  // Convert coordinates to standard Google Map search URL
  // e.g., settings.coordinates = "-6.3245, 106.8322"
  const cleanCoords = settings.coordinates.replace(/\s+/g, '');
  const iframeSrc = `https://maps.google.com/maps?q=${cleanCoords}&z=16&output=embed`;
  const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${cleanCoords}`;

  return (
    <section id="kontak" className="py-20 bg-white relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-indigo-700 rounded-full font-black text-[10px] uppercase font-mono tracking-wider border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
            <MapPin className="w-3.5 h-3.5" /> Lokasi & Kontak Toko
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">Kunjungi Workshop Kami</h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto font-bold uppercase tracking-wider">
            Silahkan datang langsung untuk tes proyektor sepuasnya sambil ngopi mumpung unit masih ready!
          </p>
        </div>

        {/* Content Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Map Left Info Box */}
          <div className="lg:col-span-5 bg-white rounded-[24px] border-2 border-slate-205 p-6 sm:p-8 flex flex-col justify-between space-y-6 hover:border-slate-950 transition-all">
            
            <div className="space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] font-black text-indigo-600 block uppercase tracking-[0.15em] font-mono">Hubungi CS Online</span>
                <h3 className="text-xl font-black text-slate-950 uppercase tracking-tight font-display">Toko Focus Projector</h3>
              </div>
 
              {/* Items */}
              <div className="space-y-4 text-xs font-sans">
                {/* Physical address */}
                <div className="flex gap-3">
                  <span className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 shrink-0 flex items-center justify-center font-bold">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-extrabold text-slate-900 block uppercase tracking-wider text-[10px]">Alamat Bengkel Kerja:</span>
                    <span className="text-slate-600 font-bold leading-relaxed block mt-0.5">{settings.address}</span>
                  </div>
                </div>
 
                {/* Opening Hours */}
                <div className="flex gap-3">
                  <span className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 shrink-0 flex items-center justify-center font-bold">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-extrabold text-slate-900 block uppercase tracking-wider text-[10px]">Jam Operasional:</span>
                    <span className="text-slate-600 font-bold block mt-0.5">Senin - Sabtu: 09.00 - 20.00 WIB</span>
                    <span className="text-[10px] text-emerald-850 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded mt-1 font-black inline-block uppercase">Hari Minggu Tetap Melayani Demo via WA</span>
                  </div>
                </div>
 
                {/* WhatsApp call button */}
                <div className="flex gap-3">
                  <span className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 shrink-0 flex items-center justify-center font-bold">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-extrabold text-slate-900 block uppercase tracking-wider text-[10px]">WhatsApp Chat CS:</span>
                    <a 
                      href={`https://wa.me/${settings.phone.replace(/[^0-9]/g, '')}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-emerald-705 hover:underline font-black font-mono text-sm block mt-0.5"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
 
                {/* Email address */}
                <div className="flex gap-3">
                  <span className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 shrink-0 flex items-center justify-center font-bold">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-extrabold text-slate-900 block uppercase tracking-wider text-[10px]">Email Kantor:</span>
                    <span className="text-slate-600 font-mono font-bold block mt-0.5">{settings.email}</span>
                  </div>
                </div>
              </div>
            </div>
 
            {/* Direct Directions Navigation Button */}
            <a
              href={routeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 bg-indigo-600 border-2 border-slate-950 text-white rounded-full text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center cursor-pointer"
            >
              <Navigation className="w-4 h-4 text-white" />
              <span>Petunjuk Rute Google Maps</span>
            </a>
 
          </div>
 
          {/* Map Right embedded iframe Map representation */}
          <div className="lg:col-span-7 bg-slate-100 rounded-[32px] overflow-hidden border-4 border-slate-950 shadow-[10px_10px_0px_rgba(0,0,0,1)] relative min-h-[350px] sm:min-h-[400px]">
            <iframe
              src={iframeSrc}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 w-full h-full"
            />
          </div>
 
        </div>
 
      </div>
    </section>
  );
}

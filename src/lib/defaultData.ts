import { Product, Article, Video, ShopSettings } from '../types';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'benq-mh535',
    name: 'BenQ MH535 High Contrast',
    brand: 'BenQ',
    price: 4500000,
    lumens: 3600,
    resolution: 'Full HD 1080p',
    condition: 'Sangat Baik (Lampu Baru 80 Jam)',
    description: 'Proyektor BenQ MH535 dengan kontras tinggi cocok sekali untuk home theater atau presentasi di ruangan terang. Gambar sangat tajam, port HDMI ganda, warna DLP presisi super jernih khas BenQ.',
    imageUrl: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80',
    iconName: 'Tv',
    status: 'Tersedia'
  },
  {
    id: 'epson-eb-x400',
    name: 'Epson EB-X400 3LCD Tech',
    brand: 'Epson',
    price: 2850000,
    lumens: 3300,
    resolution: 'XGA (1024x768)',
    condition: 'Baik (Bandel, Fisik Mulus)',
    description: 'Rajanya ketahanan proyektor untuk kantor atau sekolah. Teknologi 3LCD menghasilkan warna yang sangat cerah tanpa efek pelangi. Suku cadang murah, lampu awet tahan lama. Tinggal pasang langsung gas!',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    iconName: 'Video',
    status: 'Tersedia'
  },
  {
    id: 'optoma-hd144x',
    name: 'Optoma HD144X Cinema Edition',
    brand: 'Optoma',
    price: 5200000,
    lumens: 3200,
    resolution: 'Full HD 1080p',
    condition: 'Sangat Baik (Lensa Cling, Lampu Rendah)',
    description: 'Cocok banget buat agan yang pingin punya mini bioskop pribadi di kamar. Dilengkapi fitur Dynamic Black dan mode game 3D sync. Respons mantap dan warna sinematik memukau.',
    imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
    iconName: 'Sparkles',
    status: 'Tersedia'
  },
  {
    id: 'panasonic-pt-vx610',
    name: 'Panasonic PT-VX610 Aula Monster',
    brand: 'Panasonic',
    price: 7500000,
    lumens: 5500,
    resolution: 'WUXGA (1920x1200)',
    condition: 'Mulus Sekali (Ex Kantor Pajak, Segel)',
    description: 'Kategori proyektor profesional berdaya sorot luar biasa tinggi. Sangat cocok untuk aula besar, masjid, gereja, atau ruang meeting korporat berukuran besar. Masih sangat terang benderang walau lampu ruangan menyala semua.',
    imageUrl: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=800&q=80',
    iconName: 'Monitor',
    status: 'Tersedia'
  },
  {
    id: 'viewsonic-pa503w',
    name: 'ViewSonic PA503W SuperColor',
    brand: 'ViewSonic',
    price: 3200000,
    lumens: 3600,
    resolution: 'WXGA (1280x800)',
    condition: 'Sangat Baik (Fullset Dus)',
    description: 'Proyektor ViewSonic dengan teknologi SuperColor eksklusif yang menawarkan rentang warna yang lebih luas untuk produksi gambar yang indah di hampir semua lingkungan. Sangat hemat energi dengan fitur SuperEco.',
    imageUrl: 'https://images.unsplash.com/photo-1574267432553-4b4628081c31?auto=format&fit=crop&w=800&q=80',
    iconName: 'Laptop',
    status: 'Terjual'
  }
];

export const DEFAULT_ARTICLES: Article[] = [
  {
    id: 'tips-memilih',
    title: '5 Tips Wajib Sebelum Membeli Proyektor Seken',
    content: `Membeli proyektor bekas (secondhand) bisa menjadi solusi super hemat jika Anda tahu apa saja yang harus diperiksa secara teliti. Berikut adalah 5 parameter penting yang wajib Anda ketahui:

1. Periksa Jumlah Jam Lampu (Lamp Hours)
Lampu proyektor memiliki masa pakai (rata-rata 3.000 hingga 10.000 jam tergantung tipe). Pastikan Anda mengecek menu pengaturan sistem untuk melihat sisa jam lampu yang telah terpakai. Fokus Projector selalu menginfokan kondisi sisa jam lampu secara detail dan jujur.

2. Cek Kejernihan Lensa (Lens Scratch)
Matikan proyektor, lalu gunakan senter smartphone untuk menyinari kaca lensa dari luar. Pastikan tidak ada goresan atau jamur tebal di dalam lensa karena akan mempengaruhi fokus dan ketajaman sebaran cahaya di layar.

3. Uji Kualitas Pancaran Warna (Warna Dasar)
Tampilkan background layar putih polos dan amati apakah ada bintik-bintik putih/hitam (pada engine DLP, ini gejala DMD chip mulai rusak) atau muncul bayangan kemerahan/kekuningan di pinggir layar (pada engine 3LCD, ini pertanda polarisator LCD mulai aus).

4. Perhatikan Sirkulasi Udara & Suara Kipas
Nyalakan unit minimal selama 15 menit. Rasakan hembusan udara hangat dari kipas exhaust. Jika suara kipas terlalu bising atau terdengar berderit kasar, kemungkinan kipas dipenuhi tumpukan debu tebal dan memerlukan servis/pembersihan total agar heatsink tidak overheat.

5. Pastikan Seluruh Port Input Berfungsi Normal
Uji coba semua port HDMI, VGA, maupun USB dengan menyambungkannya ke laptop. Terkadang ada proyektor dengan kondisi fisik mulus namun port HDMI-nya sudah longgar atau mati akibat lonjakan listrik.

Di workshop kami di Lenteng Agung, seluruh 5 aspek ini selalu kami uji secara maksimal demi kepuasan pembeli!`,
    category: 'Panduan Pembelian',
    imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'proyektor-nobar',
    title: 'Omset Kafe Melejit Lewat Event Nonton Bareng (Nobar)',
    content: `Ingin kafe atau angkringan Anda selalu ramai dipadati pelanggan setiap akhir pekan? Event Nonton Bareng (Nobar) sepak bola liga top dunia atau balapan MotoGP adalah magnet yang terbukti luar biasa ampuh!

Mengapa Memilih Proyektor Dibandingkan Smart TV?
Dengan kisaran harga yang sama, TV hanya mendapatkan layar berukuran 43-55 inci. Sedangkan proyektor bekas berkualitas tinggi seharga Rp 2-3 Jutaan sanggup memproyeksikan gambar hingga berdiameter 100-150 inci! Layar raksasa ini sangat memudahkan pelanggan dari sudut terjauh kafe sekalipun untuk ikut menikmati jalannya pertandingan dengan atmosfer layaknya di stadion.

Proyektor Rekomendasi Guna Kebutuhan Kafe:
- Epson EB-X400: Handal, tahan banting, suku cadang ekonomis, warna cerah walau ada lampu kafe yang dinyalakan.
- BenQ MH535: Full HD tajam, warna bola sepak terlihat natural tanpa kendala lag berkat latency DLP yang sangat minim.

Faktor Penting Setting Nobar Kafe:
- Gunakan layar screen khusus (proyektor portabel / tripod screen) alih-alih tembak ke tembok bergelombang seadanya.
- Pasang speaker eksternal yang mumpuni agar uforia riuh penonton terasa makin hidup dan seru.

Dapatkan rekomendasi setting visual nobar terbaik untuk tempat usaha Anda secara gratis dengan mengunjungi workshop Focus Projector.`,
    category: 'Strategi Usaha',
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80'
  }
];

export const DEFAULT_VIDEOS: Video[] = [
  {
    id: 'demo-cinematic',
    title: 'Demo Ketajaman Proyektor Optoma Untuk Home Cinema',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder link
    description: 'Menampilkan kualitas contrast ratio dan dynamic range luar biasa saat memutar video alam 4K di ruangan redup menggunakan layar abu-abu.'
  },
  {
    id: 'tips-perawatan',
    title: 'Edukasi: Cara Membersihkan Filter Udara Proyektor LCD',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder link
    description: 'Panduan video interaktif membersihkan filter jaring busa pada proyektor Epson untuk memperlancar sirkulasi udara sehingga masa pakai lampu optimal.'
  }
];

export const DEFAULT_SETTINGS: ShopSettings = {
  id: 'profile',
  shopName: 'Focus Projector Lenteng Agung',
  aboutTitle: 'Toko Proyektor Seken Berkualitas, Bergaransi & Terpercaya',
  aboutContent: 'Berdiri kokoh sejak tahun 2018 di Jakarta Selatan, Focus Projector berkomitmen penuh untuk menghadirkan proyektor seken kualitas pilihan terbaik bagi keperluan kantor, sekolah, tempat hiburan kafe, hingga bioskop keluarga di rumah. \n\nKami sangat memahami kekhawatiran konsumen ketika membeli peralatan elektronik bekas. Oleh karena itu, seluruh unit proyektor yang kami jual wajib melewati 30 parameter pengetesan Quality Control (QC) ketat bebas rekayasa. Kami juga memfasilitasi demo produk di toko secara gratis, menyajikan data sisa jam lampu yang akurat, serta menyertakan garansi toko yang handal demi kenyamanan berbelanja Anda.',
  address: 'Jl. Raya Lenteng Agung No.45, Jagakarsa, Kota Jakarta Selatan, DKI Jakarta 12610 (Dekat Stasiun Lenteng Agung)',
  phone: '+6281234567890',
  email: 'sales@focusprojector.com',
  coordinates: '-6.3245, 106.8322'
};

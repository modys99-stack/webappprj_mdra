import { jsPDF } from 'jspdf';
import { Order, ShopSettings } from '../types';

export const generateInvoicePDF = (order: Order, settings: ShopSettings | null) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const shopName = settings?.shopName || "Focus Projector";
  const shopPhone = settings?.phone || "+62 821-2555-5204";
  const shopEmail = settings?.email || "focusprojector.la@gmail.com";
  const shopAddress = settings?.address || "Jl. Raya Lenteng Agung No. 12, Jakarta Selatan";

  // Stylized Premium PDF Theme Colors
  const primaryColor = [15, 23, 42]; // Slate 900
  const secondaryColor = [79, 70, 229]; // Indigo 600
  const lightBgColor = [248, 250, 252]; // Slate 50
  const borderColor = [226, 232, 240]; // Slate 200

  // 1. Draw Header Accent Top Bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 6, 'F');

  // 2. Company / Shop Brand Identity
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(shopName.toUpperCase(), 14, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('LENTENG AGUNG - SPECIALIST PROYEKING TERCEPAT & TERPERCAYA', 14, 25);

  // Shop Address Info
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`${shopAddress}`, 14, 30);
  doc.text(`WhatsApp: ${shopPhone}  |  Email: ${shopEmail}`, 14, 34);

  // Right-aligned INVOICE LABEL
  doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.rect(140, 15, 56, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('NOTA PENJUALAN', 143, 21);

  // 3. Horizontal separator line
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.4);
  doc.line(14, 39, 196, 39);

  // 4. Customer Info & Invoice Meta Block
  const getOrderDateString = () => {
    if (order.createdAt) {
      if (typeof order.createdAt.toDate === 'function') {
        return order.createdAt.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      }
      if (order.createdAt.seconds) {
        return new Date(order.createdAt.seconds * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      }
      const parsed = new Date(order.createdAt);
      if (!isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    }
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  // Metadata block (Left)
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('INFORMASI TRANSAKSI:', 14, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Nomor Order: #${order.id}`, 14, 52);
  doc.text(`Tanggal     : ${getOrderDateString()}`, 14, 57);
  doc.text(`Metode Bayar: ${order.paymentMethod}`, 14, 62);
  
  // Payment Status with visual pill
  doc.text(`Status      : `, 14, 67);
  doc.setFont('helvetica', 'bold');
  if (order.paymentStatus === 'PAID') {
    doc.setTextColor(16, 185, 129); // Emerald 500
    doc.text('LUNAS / PAID', 33, 67);
  } else if (order.paymentStatus === 'PENDING') {
    doc.setTextColor(245, 158, 11); // Amber 500
    doc.text('BELUM LUNAS / PENDING', 33, 67);
  } else {
    doc.setTextColor(239, 68, 68); // Red 500
    doc.text('DIBATALKAN / CANCELLED', 33, 67);
  }

  // Customer block (Right)
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PELANGGAN KONSUMEN:', 110, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Nama   : ${order.customerName}`, 110, 52);
  doc.text(`No. HP : ${order.customerPhone}`, 110, 57);
  doc.text(`Alamat :`, 110, 62);
  
  // Multi-line address wrapping for shipping
  const splitAddress = doc.splitTextToSize(order.customerAddress, 86);
  doc.text(splitAddress, 123, 62);

  // Line before table
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.line(14, 76, 196, 76);

  // 5. Build Itemized Invoice Table
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, 82, 182, 7.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('NO', 16, 87);
  doc.text('NAMA BARANG / TYPE PROYEKTOR', 28, 87);
  doc.text('HARGA SATUAN', 110, 87);
  doc.text('QTY', 152, 87);
  doc.text('SUBTOTAL', 172, 87);

  // Render Rows
  let currentY = 89.5;
  const rowHeight = 7.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);

  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  order.items.forEach((item, index) => {
    // Zebra striping bg
    if (index % 2 === 0) {
      doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
      doc.rect(14, currentY, 182, rowHeight, 'F');
    }

    // Border line bottom row
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.line(14, currentY + rowHeight, 196, currentY + rowHeight);

    // Text cells
    doc.text((index + 1).toString(), 17, currentY + 5);
    
    // Narrow title if too long
    const shortName = item.productName.length > 40 ? item.productName.substring(0, 38) + '...' : item.productName;
    doc.text(shortName, 28, currentY + 5);
    
    doc.text(formatIDR(item.price), 110, currentY + 5);
    doc.text(item.quantity.toString(), 154, currentY + 5);
    doc.text(formatIDR(item.price * item.quantity), 172, currentY + 5);

    currentY += rowHeight;
  });

  // 6. Cost Totals Area
  currentY += 4;
  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setLineWidth(0.5);
  doc.line(110, currentY, 196, currentY);

  currentY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal Belanja:', 110, currentY);
  doc.text(formatIDR(order.totalAmount), 166, currentY);

  currentY += 5;
  doc.text('Biaya Administrasi/PPN:', 110, currentY);
  doc.text('Rp0 (Free)', 166, currentY);

  currentY += 6;
  doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
  doc.rect(110, currentY - 4.5, 86, 6.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text('TOTAL PEMBAYARAN:', 112, currentY);
  doc.text(formatIDR(order.totalAmount), 166, currentY);

  // 7. Footer Seal & QR Sign-off Representation
  currentY += 15;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Nota ini sah diterbitkan secara otomatis oleh system web Focus Projector Lenteng Agung.', 14, currentY);
  doc.text('Harap simpan nota PDF ini sebagai bukti garansi proyektor dan kelengkapan unit Anda.', 14, currentY + 4);

  // Admin/Shop Sign-off Box
  const signY = currentY - 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Hormat Kami,', 150, signY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Focus Projector Staff', 150, signY + 12);
  doc.setDrawColor(203, 213, 225);
  doc.line(146, signY + 14, 184, signY + 14);

  // Save the generated document
  doc.save(`Invoice_FocusProjector_${order.id}.pdf`);
};

export const getWhatsAppInvoiceMessage = (order: Order, settings: ShopSettings | null) => {
  const shopName = settings?.shopName || "Focus Projector";
  const formattedAmount = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(order.totalAmount);

  const itemsText = order.items.map(item => `- *${item.productName}* (${item.quantity}x) @ ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.price)}`).join('\n');

  const text = `*PEMBAYARAN DITERIMA & LUNAS* ✅🎥⚡
_Invoice Nota Penjualan - ${shopName}_

Halo Kak *${order.customerName}*,
Kami mengonfirmasi bahwa pembayaran untuk transaksi Anda telah berhasil kami verifikasi dan berstatus *LUNAS (PAID)*! Terima kasih banyak atas kepercayaan Anda memilih ${shopName} Lenteng Agung.

*DETAIL TRANSAKSI:*
• *ID Order:* ${order.id}
• *Metode:* ${order.paymentMethod}
• *Metode Kirim:* Kirim Kurir / Ambil di Toko
• *Tujuan:* ${order.customerAddress}

*DAFTAR BARANG:*
${itemsText}

*TOTAL LUNAS:* *${formattedAmount}* 💳

_Nota resmi berformat PDF telah dihasilkan oleh admin dan dikirimkan pada pesan ini. Mohon simpan nota tersebut sebagai kartu jaminan garansi unit Anda._

Ada pertanyaan tambahan? Hubungi kami langsung di chat ini.

Salam hangat,
*Focus Projector Lenteng Agung*
*Menerangi Segala Event, Kantor & Ruang Belajar Anda!* 🎥💻`;

  return encodeURIComponent(text);
};

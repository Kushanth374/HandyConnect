import jsPDF from 'jspdf';

export const generateInvoicePDF = (booking) => {
  const doc = new jsPDF();

  const totalCost = Number(booking.finalCost || booking.estimatedCost || 0);
  const laborCost = Number(booking.laborCost) > 0 
    ? Number(booking.laborCost) 
    : (Number(booking.sparePartsCost) > 0 ? totalCost - Number(booking.sparePartsCost) : Math.round(totalCost * 0.77));
  const partsCost = Number(booking.sparePartsCost) || 0;
  const serviceFee = Number(booking.serviceFee) > 0 
    ? Number(booking.serviceFee) 
    : Math.round((laborCost + partsCost) * 0.05);
  const taxAmount = Number(booking.taxAmount) > 0 
    ? Number(booking.taxAmount) 
    : Math.round((laborCost + partsCost) * 0.18);
  const discountAmount = Number(booking.discountAmount) || 0;
  const grandTotal = laborCost + partsCost + serviceFee + taxAmount - discountAmount;

  // Header Background (Slate Dark)
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 42, 'F');

  // Brand Name & Tagline
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('HandyConnect', 14, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text('On-Demand Local Home Services Platform', 14, 27);
  doc.text('Official Tax Invoice & Payment Receipt', 14, 33);

  // Status Badge on Top Right
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.roundedRect(145, 14, 51, 14, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('PAID & VERIFIED', 149, 23);

  // Invoice Reference Grid
  doc.setTextColor(30, 41, 59); // slate-800
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`INVOICE NO: INV-${(booking._id || '').substring(0, 8).toUpperCase()}`, 14, 52);
  doc.text(`DATE: ${new Date(booking.paidAt || booking.updatedAt || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, 140, 52);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Txn ID: ${booking.transactionId || 'TXN_SIMULATED'}`, 14, 58);
  doc.text(`Payment Method: ${(booking.paymentMethod || 'UPI').toUpperCase()}`, 140, 58);

  // Divider Line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 64, 196, 64);

  // Customer & Provider Information Cards
  // Customer Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 68, 88, 36, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Billed To (Customer):', 18, 75);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Name: ${booking.customerId?.name || 'Customer'}`, 18, 82);
  if (booking.customerId?.phone) doc.text(`Phone: ${booking.customerId.phone}`, 18, 88);
  doc.text(`Address: ${booking.address || ''}, ${booking.city || ''}`, 18, 94);

  // Provider Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(108, 68, 88, 36, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Service Provider:', 112, 75);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Name: ${booking.providerId?.name || 'HandyConnect Professional'}`, 112, 82);
  doc.text(`Business: ${booking.providerId?.businessName || 'Independent Specialist'}`, 112, 88);
  if (booking.providerId?.phone) doc.text(`Contact: ${booking.providerId.phone}`, 112, 94);

  // Service Description Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Service Title: ${booking.serviceTitle || 'Home Service'}`, 14, 112);

  // Itemized Pricing Table Header
  let startY = 118;
  doc.setFillColor(30, 41, 59); // dark header
  doc.rect(14, startY, 182, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('Line Item / Cost Category', 18, startY + 6);
  doc.text('Rate Type', 130, startY + 6);
  doc.text('Amount (INR)', 165, startY + 6);

  // Table Items
  const items = [
    { name: 'Base Labor & Technical Service Charge', type: 'Service Fee', amount: laborCost },
  ];
  if (partsCost > 0) {
    items.push({ name: 'Spare Parts & Materials Supplied', type: 'Hardware', amount: partsCost });
  }
  items.push({ name: 'Platform Convenience Fee (5%)', type: 'Platform Charge', amount: serviceFee });
  items.push({ name: 'Goods & Service Tax (GST 18%)', type: 'Government Tax', amount: taxAmount });
  if (discountAmount > 0) {
    items.push({ name: 'Promotional Discount / Coupon', type: 'Discount', amount: -discountAmount });
  }

  let currentY = startY + 9;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  items.forEach((item, index) => {
    // Zebra striping
    if (index % 2 === 0) {
      doc.setFillColor(241, 245, 249);
      doc.rect(14, currentY, 182, 8, 'F');
    }
    doc.setTextColor(51, 65, 85);
    doc.text(item.name, 18, currentY + 5.5);
    doc.text(item.type, 130, currentY + 5.5);
    const amtStr = item.amount < 0 
      ? `- INR ${Math.abs(item.amount).toLocaleString('en-IN')}`
      : `INR ${item.amount.toLocaleString('en-IN')}`;
    doc.text(amtStr, 165, currentY + 5.5);
    currentY += 8;
  });

  // Table Bottom Line
  doc.setDrawColor(203, 213, 225);
  doc.line(14, currentY, 196, currentY);

  // Total Summary Box
  currentY += 6;
  doc.setFillColor(238, 242, 255); // indigo-50
  doc.roundedRect(110, currentY, 86, 28, 2, 2, 'F');
  doc.setDrawColor(99, 102, 241); // indigo-500
  doc.roundedRect(110, currentY, 86, 28, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(67, 56, 202); // indigo-700
  doc.text('Total Amount Paid:', 116, currentY + 12);
  doc.text(`INR ${grandTotal.toLocaleString('en-IN')}`, 155, currentY + 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Inclusive of all taxes & charges', 116, currentY + 20);

  // Terms & Footer
  const footerY = 250;
  doc.setDrawColor(226, 232, 240);
  doc.line(14, footerY, 196, footerY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('Terms & Support Information:', 14, footerY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('1. This invoice serves as an official electronic receipt for services rendered via HandyConnect.', 14, footerY + 11);
  doc.text('2. For dispute resolution, warranty coverage, or billing issues, email support@handyconnect.com within 7 days.', 14, footerY + 16);
  doc.text('3. HandyConnect is an automated marketplace connector. Service quality is guaranteed by the registered provider.', 14, footerY + 21);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(99, 102, 241);
  doc.text('Thank you for using HandyConnect!', 14, footerY + 28);

  // Save PDF
  const filename = `Invoice_${(booking.serviceTitle || 'Service').replace(/[^a-zA-Z0-9]/g, '_')}_${(booking._id || 'receipt').slice(-6)}.pdf`;
  doc.save(filename);
};

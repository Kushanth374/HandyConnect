import jsPDF from 'jspdf';

export const generateInvoicePDF = (booking) => {
  const doc = new jsPDF();

  // Header Background
  doc.setFillColor(30, 41, 59); // dark slate
  doc.rect(0, 0, 210, 40, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('HandyConnect', 14, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Official Service Invoice & Receipt', 14, 30);

  // Invoice Details Box
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 150, 20);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Transaction ID: ${booking.transactionId || 'TXN_N/A'}`, 130, 26);
  doc.text(`Date: ${new Date(booking.paidAt || Date.now()).toLocaleDateString()}`, 130, 31);

  // Customer & Provider Information
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Customer Details:', 14, 55);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Name: ${booking.customerId?.name || 'Customer'}`, 14, 62);
  doc.text(`City: ${booking.city || booking.address || 'N/A'}`, 14, 68);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Provider Details:', 120, 55);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Provider: ${booking.providerId?.name || 'HandyConnect Pro'}`, 120, 62);
  doc.text(`Business: ${booking.providerId?.businessName || 'Specialist'}`, 120, 68);

  // Divider Line
  doc.setDrawColor(200, 200, 200);
  doc.line(14, 80, 196, 80);

  // Service Breakdown Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(14, 88, 182, 10, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Service Description', 18, 95);
  doc.text('Payment Method', 110, 95);
  doc.text('Amount (INR)', 160, 95);

  // Table Body
  doc.setFont('helvetica', 'normal');
  doc.text(booking.serviceTitle || 'Home Service Repair', 18, 107);
  doc.text((booking.paymentMethod || 'UPI').toUpperCase(), 110, 107);
  doc.text(`INR ${(booking.finalCost || booking.estimatedCost || 0).toLocaleString()}`, 160, 107);

  // Total Summary Box
  doc.setFillColor(238, 242, 255);
  doc.rect(120, 120, 76, 25, 'F');
  doc.setDrawColor(99, 102, 241);
  doc.rect(120, 120, 76, 25, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(67, 56, 202);
  doc.text('Total Paid:', 126, 132);
  doc.text(`INR ${(booking.finalCost || booking.estimatedCost || 0).toLocaleString()}`, 155, 132);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Status: PAID & VERIFIED', 126, 139);

  // Footer
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text('Thank you for choosing HandyConnect! For support, contact help@handyconnect.com', 14, 280);

  // Save PDF
  doc.save(`Invoice_${booking.serviceTitle?.replace(/\s+/g, '_')}_${booking._id}.pdf`);
};

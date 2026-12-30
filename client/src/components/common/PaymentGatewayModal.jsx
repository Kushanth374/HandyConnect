import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCreditCard, FiX, FiCheckCircle, FiDownload, FiShield, FiSmartphone } from 'react-icons/fi';
import { jsPDF } from 'jspdf';
import { toast } from 'react-toastify';

export default function PaymentGatewayModal({ booking, isOpen, onClose, onSuccess }) {
  const [activeMethod, setActiveMethod] = useState('upi'); // 'upi' | 'card' | 'cod'
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });

  if (!isOpen || !booking) return null;

  const totalAmount = booking.finalCost || booking.estimatedCost || 450;
  const laborCost = booking.laborCost || Math.round(totalAmount * 0.7);
  const partsCost = booking.sparePartsCost || Math.round(totalAmount * 0.2);
  const taxCost = booking.taxAmount || Math.round(totalAmount * 0.1);

  const handlePay = (e) => {
    e.preventDefault();
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      setPaid(true);
      toast.success('Payment successfully processed! Receipt generated.');
      if (onSuccess) onSuccess();
    }, 1500);
  };

  const handleDownloadInvoice = () => {
    try {
      const doc = new jsPDF();

      // Header
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 210, 40, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('HandyConnect', 14, 22);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('OFFICIAL TAX INVOICE & RECEIPT', 14, 30);
      doc.text(`Receipt #: HC-INV-${Math.floor(100000 + Math.random() * 900000)}`, 140, 22);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 140, 30);

      // Customer & Booking Details
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Service Details:', 14, 55);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Service Title: ${booking.serviceTitle || 'Home Service Repair'}`, 14, 63);
      doc.text(`Customer Name: ${booking.customerId?.name || 'Customer'}`, 14, 70);
      doc.text(`Provider: ${booking.providerId?.name || 'Assigned Specialist'}`, 14, 77);
      doc.text(`Payment Method: ${activeMethod.toUpperCase()}`, 14, 84);

      // Line items table
      doc.setFillColor(241, 245, 249);
      doc.rect(14, 95, 182, 10, 'F');
      doc.setFont('helvetica', 'bold');
      doc.text('Item Description', 18, 101);
      doc.text('Amount (INR)', 160, 101);

      doc.setFont('helvetica', 'normal');
      doc.text('Technician Service & Labor Charge', 18, 113);
      doc.text(`INR ${laborCost}.00`, 160, 113);

      doc.text('Spare Parts & Materials Allowance', 18, 122);
      doc.text(`INR ${partsCost}.00`, 160, 122);

      doc.text('GST Tax (18% Statutory)', 18, 131);
      doc.text(`INR ${taxCost}.00`, 160, 131);

      // Total
      doc.setDrawColor(203, 213, 225);
      doc.line(14, 140, 196, 140);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Total Paid:', 18, 150);
      doc.text(`INR ${totalAmount}.00`, 160, 150);

      // Footer
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text('Thank you for choosing HandyConnect Verified Local Specialists.', 14, 175);
      doc.text('This is a computer-generated invoice. No signature required.', 14, 181);

      doc.save(`HandyConnect_Invoice_${booking._id || 'receipt'}.pdf`);
    } catch (err) {
      toast.error('Failed to generate PDF invoice');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl text-white"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-600/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                <FiShield className="text-xl" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-display text-white">HandyConnect Secure Checkout</h2>
                <p className="text-xs text-slate-400">256-Bit Encrypted Payment Gateway</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
            >
              <FiX className="text-xl" />
            </button>
          </div>

          {paid ? (
            /* Success & Invoice Download Screen */
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center text-3xl animate-bounce">
                <FiCheckCircle />
              </div>
              <h3 className="text-2xl font-bold font-display text-white">Payment Successful!</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Your payment of <span className="text-emerald-400 font-bold">₹{totalAmount}</span> has been processed and held in escrow until job signoff.
              </p>

              <div className="pt-4 flex items-center justify-center space-x-3">
                <button
                  onClick={handleDownloadInvoice}
                  className="py-3 px-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/30 text-sm flex items-center space-x-2 transition-all"
                >
                  <FiDownload />
                  <span>Download PDF Tax Invoice</span>
                </button>
                <button
                  onClick={onClose}
                  className="py-3 px-5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-2xl text-sm transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            /* Payment Form */
            <div className="mt-5 space-y-5">
              {/* Order Summary Pill */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Total Payable Amount</div>
                  <div className="text-sm font-bold text-white mt-0.5">{booking.serviceTitle}</div>
                </div>
                <div className="text-2xl font-extrabold text-orange-400">₹{totalAmount}</div>
              </div>

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMethod('upi')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all ${
                    activeMethod === 'upi'
                      ? 'bg-orange-600/20 border-indigo-500 text-amber-300 shadow-md shadow-orange-500/10'
                      : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <FiSmartphone className="text-lg" />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMethod('card')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all ${
                    activeMethod === 'card'
                      ? 'bg-orange-600/20 border-indigo-500 text-amber-300 shadow-md shadow-orange-500/10'
                      : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <FiCreditCard className="text-lg" />
                  <span>Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMethod('cod')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all ${
                    activeMethod === 'cod'
                      ? 'bg-orange-600/20 border-indigo-500 text-amber-300 shadow-md shadow-orange-500/10'
                      : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-base">💵</span>
                  <span>Cash After Job</span>
                </button>
              </div>

              {/* UPI Tab View */}
              {activeMethod === 'upi' && (
                <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl text-center space-y-3">
                  <div className="text-xs text-slate-400 font-medium">Scan QR code using GPay, PhonePe, Paytm or any UPI App:</div>
                  <div className="w-36 h-36 mx-auto p-2 bg-white rounded-2xl shadow-xl flex items-center justify-center">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=handyconnect@upi%26pn=HandyConnect%26am=${totalAmount}%26cu=INR`}
                      alt="UPI QR Code"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="text-[11px] text-amber-300 font-mono">UPI ID: handyconnect@upi</div>
                </div>
              )}

              {/* Card Tab View */}
              {activeMethod === 'card' && (
                <form onSubmit={handlePay} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Rahul Sharma"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4111 2222 3333 4444"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        required
                        placeholder="08/28"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">CVV</label>
                      <input
                        type="password"
                        required
                        maxLength="4"
                        placeholder="123"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                </form>
              )}

              {/* Pay Button */}
              <button
                onClick={handlePay}
                disabled={processing}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-indigo-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/30 text-sm flex items-center justify-center space-x-2 transition-all"
              >
                {processing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Authorizing Payment...</span>
                  </>
                ) : (
                  <>
                    <FiShield className="text-emerald-400" />
                    <span>Pay ₹{totalAmount} & Complete Booking</span>
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

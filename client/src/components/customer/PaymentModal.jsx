import { useState } from 'react';
import { customerAPI } from '../../services/api';
import { generateInvoicePDF } from '../../utils/InvoiceGenerator';
import { FiX, FiCheckCircle, FiDownload, FiCreditCard, FiSmartphone, FiGlobe } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';
import { formatINR } from '../../utils/currency';
import { toast } from 'react-toastify';

export default function PaymentModal({ booking, onClose, onSuccess }) {
  const [method, setMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);
  const [paidBooking, setPaidBooking] = useState(null);

  const amount = booking.finalCost || booking.estimatedCost || 0;

  const handlePay = async () => {
    setProcessing(true);
    try {
      // Simulate gateway delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const res = await customerAPI.payBooking(booking._id, { paymentMethod: method });
      setPaidBooking(res.data.data);
      toast.success('Payment completed successfully!');
      if (onSuccess) onSuccess(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  const paymentMethods = [
    { id: 'upi', label: 'UPI / QR Code', icon: <FiSmartphone size={20} />, sub: 'GPay, PhonePe, Paytm' },
    { id: 'card', label: 'Credit / Debit Card', icon: <FiCreditCard size={20} />, sub: 'Visa, MasterCard, RuPay' },
    { id: 'netbanking', label: 'Net Banking', icon: <FiGlobe size={20} />, sub: 'HDFC, ICICI, SBI & More' },
    { id: 'cash', label: 'Cash on Service', icon: <TbCurrencyRupee size={20} />, sub: 'Pay directly to provider in ₹' },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-800/40">
          <div>
            <h3 className="font-bold text-white text-lg">Checkout & Payment</h3>
            <p className="text-xs text-slate-400">Complete payment to finalize job receipt</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <FiX size={18} />
          </button>
        </div>

        {paidBooking ? (
          /* Payment Success View */
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <FiCheckCircle size={36} />
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-1">Payment Successful!</h4>
              <p className="text-sm text-slate-400">Transaction ID: <span className="text-slate-200 font-mono">{paidBooking.transactionId}</span></p>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl text-left border border-slate-800 text-sm space-y-2">
              <div className="flex justify-between text-slate-400">
                <span>Service:</span>
                <span className="text-white font-medium">{paidBooking.serviceTitle}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Method:</span>
                <span className="text-emerald-400 uppercase font-medium">{paidBooking.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-slate-400 pt-2 border-t border-slate-800">
                <span className="font-bold text-white">Amount Paid:</span>
                <span className="font-bold text-white">{formatINR(amount)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => generateInvoicePDF(paidBooking)}
                className="flex-1 py-3 px-4 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
              >
                <FiDownload size={16} /> Download Invoice (PDF)
              </button>
              <button
                onClick={onClose}
                className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium text-sm transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Payment Form View */
          <div className="p-6 space-y-5">
            {/* Amount Banner */}
            <div className="bg-gradient-to-r from-blue-900/30 to-violet-900/30 border border-orange-500/20 rounded-xl p-4 flex justify-between items-center">
              <div>
                <p className="text-xs text-slate-400">Service Title</p>
                <p className="font-bold text-white text-sm line-clamp-1">{booking.serviceTitle}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Total Amount</p>
                <p className="text-xl font-extrabold text-orange-400">{formatINR(amount)}</p>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select Payment Method</label>
              <div className="space-y-2">
                {paymentMethods.map((pm) => (
                  <div
                    key={pm.id}
                    onClick={() => setMethod(pm.id)}
                    className={`p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                      method === pm.id
                        ? 'bg-orange-600/10 border-blue-500 text-white shadow-md'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${method === pm.id ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      {pm.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">{pm.label}</p>
                      <p className="text-xs text-slate-500">{pm.sub}</p>
                    </div>
                    <input
                      type="radio"
                      name="payment_method"
                      checked={method === pm.id}
                      onChange={() => setMethod(pm.id)}
                      className="accent-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold rounded-xl text-sm shadow-xl shadow-orange-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <span>Pay {formatINR(amount)} Now</span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

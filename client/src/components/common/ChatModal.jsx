import { useState, useEffect, useRef } from 'react';
import { bookingAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiX, FiSend, FiMessageSquare } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function ChatModal({ bookingId, onClose }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const fetchMessages = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await bookingAPI.getBookingMessages(bookingId);
      setMessages(res.data.data || []);
      setBookingInfo(res.data.bookingInfo || null);
    } catch (err) {
      if (!silent) toast.error('Failed to load chat history');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(() => {
      fetchMessages(true);
    }, 3000);
    return () => clearInterval(interval);
  }, [bookingId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const res = await bookingAPI.sendBookingMessage(bookingId, text.trim());
      setMessages(res.data.data || []);
      setText('');
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const QUICK_CHIPS = user?.role === 'provider' ? [
    'I am on my way!',
    'Arriving in 15 minutes.',
    'Please share photo of issue.',
    'Work completed successfully!'
  ] : [
    'Hi! Are you available today?',
    'Please bring extra spare parts.',
    'Sending photo of damaged item.',
    'Where are you currently located?'
  ];

  const handleChipClick = (chipText) => {
    setText(chipText);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setText(`[Photo Attachment: ${file.name}] ${reader.result.slice(0, 50)}...`);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-3 sm:p-4 animate-fade-in">
      <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl shadow-2xl w-full max-w-xl flex flex-col h-[85vh] sm:h-[600px] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <FiMessageSquare size={20} />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">
                {bookingInfo?.serviceTitle || 'Booking Chat'}
              </h3>
              <p className="text-xs text-slate-400">
                Live Messaging • <span className="capitalize text-orange-400">{bookingInfo?.status?.replace('_', ' ')}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/40">
          {loading ? (
            <div className="flex items-center justify-center h-full text-slate-500 text-sm">
              Loading chat messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center p-6">
              <FiMessageSquare size={36} className="mb-2 opacity-50" />
              <p className="font-medium text-slate-400">No messages yet</p>
              <p className="text-xs text-slate-600">Start the conversation regarding your booking schedule or service details.</p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isMe = msg.senderId === user?._id;
              const isPhoto = msg.text.includes('[Photo Attachment');
              return (
                <div
                  key={msg._id || idx}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-semibold text-slate-400">
                      {msg.senderName}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium uppercase tracking-wider ${
                        msg.senderRole === 'provider'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-blue-500/20 text-orange-400 border border-orange-500/30'
                      }`}
                    >
                      {msg.senderRole}
                    </span>
                  </div>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMe
                        ? 'bg-orange-600 text-white rounded-br-none shadow-md shadow-blue-900/20'
                        : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-bl-none'
                    }`}
                  >
                    {isPhoto ? (
                      <div className="flex items-center space-x-2 text-xs bg-slate-900/60 p-2 rounded-lg border border-slate-700/50">
                        <span className="text-xl">📷</span>
                        <span className="font-mono text-amber-300 truncate">{msg.text}</span>
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 px-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Chips Bar */}
        <div className="px-3 py-1.5 bg-slate-900/90 border-t border-slate-800 flex items-center space-x-1.5 overflow-x-auto text-xs">
          {QUICK_CHIPS.map((chip, i) => (
            <button
              key={i}
              onClick={() => handleChipClick(chip)}
              className="py-1 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full border border-slate-700/60 transition-colors whitespace-nowrap"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-900/60 flex items-center gap-2">
          <label className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl border border-slate-700 cursor-pointer transition-colors">
            📷
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message or upload photo..."
            className="flex-1 bg-slate-950/80 border border-slate-700/70 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <span>Send</span>
            <FiSend size={14} />
          </button>
        </form>
      </div>
    </div>
  );
}

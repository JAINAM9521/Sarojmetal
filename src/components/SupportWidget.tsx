import React, { useState } from 'react';
import { MessageCircle, HelpCircle, X, Send, ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

const PREDEFINED_QA: { q: string; a: string }[] = [
  {
    q: 'How can I place an order?',
    a: 'Browse the catalogue under Shop or Collections, select your preferred product variant, add it to your cart, and proceed to Checkout. You will sign in with a customer account before confirming the simulated order.',
  },
  {
    q: 'How can I track my order?',
    a: 'Sign in to your Customer Account and open My Orders or Track Order to view the live 7-stage fulfilment timeline and courier tracking details.',
  },
  {
    q: 'What products are available?',
    a: 'The catalogue features 43 stainless steel and Gold PVD kitchenware entries across Canisters, Ghee Pots, Satari Lotas, Glass & Serving Sets, Thali Sets, Dinner Sets, Glass Collection, Donga Sets, Coffee Dabra, and Handi & Bowls.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'This demonstration supports simulated UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery (COD). No real payment credentials are collected.',
  },
  {
    q: 'How can I request a return?',
    a: 'Open My Orders in your Customer Account, select an eligible order, and submit a Return or Cancellation request with your reason. Store administrators review requests in the Admin Panel.',
  },
  {
    q: 'How can I contact customer support?',
    a: 'You can submit an enquiry through our Contact Us page or configure a WhatsApp Business number inside Admin Settings for direct messaging.',
  },
];

export function SupportWidget() {
  const { db } = useStore();
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Welcome to Maahavira Gold by Saroj Metal Support. Select a question below for instant assistance.',
    },
  ]);

  const configuredWa = db.website.whatsappNumber.replace(/[^0-9]/g, '');

  const handleQuestion = (q: string, a: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: q },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: a },
    ]);
  };

  return (
    <>
      {/* Floating Support Controls */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 no-print">
        <button
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#171717] text-white text-xs font-semibold shadow-lg hover:bg-[#2c2c2c] transition-colors border border-white/10"
          aria-label="Open support assistant"
        >
          <HelpCircle className="w-4 h-4 text-[#C9A34E]" />
          <span className="hidden sm:inline">Help & FAQ</span>
        </button>

        <button
          type="button"
          onClick={() => setWaModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#15803D] text-white text-xs font-semibold shadow-lg hover:bg-[#166534] transition-colors"
          aria-label="WhatsApp Enquiry"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp Enquiry</span>
        </button>
      </div>

      {/* Rule-based Support Chatbot Panel */}
      {chatOpen && (
        <div
          className="fixed bottom-28 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm bg-white border border-[#E8E4DC] rounded-lg shadow-2xl overflow-hidden flex flex-col no-print"
          role="dialog"
          aria-label="Rule-based customer support assistant"
        >
          <div className="px-4 py-3 bg-[#171717] text-white flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Support Guide (Automated FAQ)</p>
              <p className="text-[11px] text-white/70">Maahavira Gold by Saroj Metal</p>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="p-1 text-white/70 hover:text-white"
              aria-label="Close support chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-64 overflow-y-auto bg-[#FAF8F3]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`text-xs leading-relaxed p-3 rounded-lg max-w-[90%] ${
                  m.sender === 'user'
                    ? 'ml-auto bg-[#E50012] text-white'
                    : 'bg-white border border-[#E8E4DC] text-[#171717]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-[#E8E4DC] bg-white space-y-1.5 max-h-48 overflow-y-auto">
            <p className="text-[11px] font-medium text-[#737373] px-1">Common Questions:</p>
            {PREDEFINED_QA.map((item) => (
              <button
                key={item.q}
                type="button"
                onClick={() => handleQuestion(item.q, item.a)}
                className="w-full text-left px-2.5 py-1.5 rounded text-xs text-[#171717] hover:bg-[#FAF8F3] border border-[#E8E4DC] flex items-center justify-between gap-2 transition-colors"
              >
                <span className="truncate">{item.q}</span>
                <Send className="w-3 h-3 text-[#A38139] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* WhatsApp Demo / Configured Dialog */}
      {waModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          onClick={() => setWaModalOpen(false)}
        >
          <div
            className="bg-white rounded-lg max-w-md w-full border border-[#E8E4DC] p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#171717]">WhatsApp Business Enquiry</h3>
              <button
                type="button"
                onClick={() => setWaModalOpen(false)}
                className="p-1 text-[#737373] hover:text-[#171717]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {configuredWa.length >= 10 ? (
              <div className="space-y-3">
                <p className="text-sm text-[#737373]">
                  Configured WhatsApp number: <strong className="text-[#171717]">+{configuredWa}</strong>
                </p>
                <a
                  href={`https://wa.me/${configuredWa}?text=${encodeURIComponent(
                    'Hello Saroj Metal, I would like to enquire about Maahavira Gold products.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-md bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534]"
                >
                  Open WhatsApp Chat <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 rounded-md bg-[#FAF8F3] border border-[#E8E4DC] text-xs text-[#737373] leading-relaxed">
                  <strong className="text-[#171717] block mb-1">Demonstration Mode Notice</strong>
                  The official Saroj Metal WhatsApp Business number has not been configured yet. Store owners can add the official WhatsApp number inside{' '}
                  <strong className="text-[#171717]">Admin Panel → Website Management</strong>.
                </div>
                <button
                  type="button"
                  onClick={() => setWaModalOpen(false)}
                  className="w-full px-4 py-2.5 rounded-md bg-[#171717] text-white text-sm font-semibold hover:bg-[#2c2c2c]"
                >
                  Close Demonstration Notice
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, CheckCircle2, ShieldAlert, FileWarning, ChevronDown } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';

export function AboutPage() {
  const { db } = useStore();
  return (
    <StorefrontLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A38139] font-semibold">About the Brand</p>
          <h1 className="font-display text-4xl font-semibold text-[#171717]">{db.website.brandStoryTitle}</h1>
        </div>
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-8 space-y-5 text-sm text-[#737373] leading-relaxed">
          <p>{db.website.brandStoryBody}</p>
          <p>
            Based in Mumbai, India, Saroj Metal curates 43 distinct designs under the Maahavira Gold retail line — spanning decorative and solid stainless steel canisters, hammered and plain Gold PVD dinner sets, traditional thali sets, ghee pots, Satari lotas, square serving dongas, Coffee Dabra, and dessert bowls.
          </p>
          <div className="pt-4 border-t border-[#E8E4DC] flex flex-wrap gap-3">
            <Link to="/shop" className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold">
              Explore 43 Products
            </Link>
            <Link to="/catalogue" className="px-5 py-2.5 rounded-md border border-[#171717] text-[#171717] text-xs font-semibold">
              View Official Leaflet
            </Link>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function ContactPage() {
  const { db, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || !message.trim()) {
      setError('Please enter your name, a valid email address, and your enquiry message.');
      return;
    }
    setError('');
    setSubmitted(true);
    showToast('Enquiry logged in demonstration mode.');
  };

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A38139] font-semibold">Customer Support</p>
          <h1 className="font-display text-4xl font-semibold text-[#171717]">Contact Us</h1>
          <p className="text-sm text-[#737373]">
            Contact details below are configurable placeholders managed from the Admin Panel until official Saroj Metal business contact records are entered.
          </p>
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3 text-xs">
            <div>
              <span className="text-[#737373] block">Location</span>
              <span className="font-semibold text-[#171717]">{db.website.officeAddressPlaceholder}</span>
            </div>
            <div>
              <span className="text-[#737373] block">Email</span>
              <span className="font-semibold text-[#171717]">{db.website.contactEmailPlaceholder}</span>
            </div>
            <div>
              <span className="text-[#737373] block">Phone</span>
              <span className="font-semibold text-[#171717]">{db.website.contactPhonePlaceholder}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-white border border-[#E8E4DC] rounded-lg p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
              <h2 className="font-display text-2xl font-semibold">Enquiry Submitted (Demo)</h2>
              <p className="text-xs text-[#737373]">
                Thank you, {name}. In production, this message will route directly to Saroj Metal support.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setPhone('');
                  setMessage('');
                }}
                className="px-4 py-2 rounded-md border border-[#E8E4DC] text-xs font-semibold"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <h2 className="font-display text-2xl font-semibold text-[#171717]">Send an Enquiry</h2>
              {error && <p className="text-[#DC2626]">{error}</p>}
              <div>
                <label className="block font-medium mb-1">Full Name *</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Email *</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Phone (Optional)</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md" />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Message / Product Code *</label>
                <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md" />
              </div>
              <button type="submit" className="px-6 py-3 rounded-md bg-[#E50012] text-white font-semibold hover:bg-[#C80010]">
                Submit Enquiry (Simulated)
              </button>
            </form>
          )}
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function CataloguePage() {
  return (
    <StorefrontLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A38139] font-semibold">Official Leaflet</p>
            <h1 className="font-display text-4xl font-semibold text-[#171717] mt-1">
              Saroj Metal Product Catalogue
            </h1>
            <p className="text-sm text-[#737373] mt-1">
              Complete 2-page leaflet featuring all 43 Maahavira Gold product entries.
            </p>
          </div>
          <a
            href="/assets/catalogue/Saroj_Metal_Leaflet.pdf"
            download="Saroj_Metal_Leaflet.pdf"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
          >
            <Download className="w-4 h-4" /> Download Original PDF
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-4 space-y-2">
            <p className="text-xs font-semibold text-[#737373]">Page 1 — Canisters, Ghee Pots & Lota Collection</p>
            <img src="/assets/catalogue/page-1.png" alt="Saroj Metal Leaflet Page 1" className="w-full h-auto border border-[#E8E4DC] rounded" />
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-4 space-y-2">
            <p className="text-xs font-semibold text-[#737373]">Page 2 — Serving Sets, Thali Sets, Dinner Sets, Glass & Donga</p>
            <img src="/assets/catalogue/page-2.png" alt="Saroj Metal Leaflet Page 2" className="w-full h-auto border border-[#E8E4DC] rounded" />
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

const FAQS = [
  {
    q: 'Are the prices shown on this demo official Saroj Metal retail prices?',
    a: 'No. Actual retail prices and inventory counts were not supplied in the leaflet. All prices shown are sample INR demonstration values editable from the Admin Panel.',
  },
  {
    q: 'Are all 43 products from the Saroj Metal leaflet included?',
    a: 'Yes. Every product from SM 01 through SM 112 (including separate entries for SM 79 6-pcs and SM 80 9-pcs Square Gold Dinner Sets) is seeded with its catalogue specifications and extracted photo.',
  },
  {
    q: 'Do I need to sign in to browse products and prices?',
    a: 'No. All products and demo prices are publicly visible. Customer sign-in is only required when placing an order.',
  },
  {
    q: 'How do payments work in this demonstration?',
    a: 'Checkout provides a simulated payment dialog supporting UPI, Credit/Debit Card, Net Banking, and Cash on Delivery with success, failure, and cancellation test states. No real payment credentials are collected.',
  },
  {
    q: 'How do Customer, Admin, and Employee panels stay synchronized?',
    a: 'All three panels read from and write to a single shared LocalStorage-backed state layer. Price edits, stock adjustments, order assignments, packing checklists, dispatch tracking, and return approvals reflect immediately across panels.',
  },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <StorefrontLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#A38139] font-semibold">Help Centre</p>
          <h1 className="font-display text-4xl font-semibold text-[#171717] mt-1">Frequently Asked Questions</h1>
        </div>
        <div className="bg-white border border-[#E8E4DC] rounded-lg divide-y divide-[#E8E4DC]">
          {FAQS.map((item, idx) => (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[#171717]"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
              </button>
              {openIdx === idx && <p className="px-6 pb-5 text-xs text-[#737373] leading-relaxed">{item.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function DraftPolicyPage({
  title,
  sections,
}: {
  title: string;
  sections: { heading: string; body: string }[];
}) {
  const { db } = useStore();
  return (
    <StorefrontLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="p-4 rounded-md bg-[#FAF8F3] border border-[#C9A34E]/60 text-xs text-[#A38139] font-medium">
          {db.website.policyNotice}
        </div>
        <h1 className="font-display text-4xl font-semibold text-[#171717]">{title}</h1>
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-8 space-y-6">
          {sections.map((s) => (
            <section key={s.heading} className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#171717]">{s.heading}</h2>
              <p className="text-xs text-[#737373] leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function UnauthorizedPage() {
  return (
    <StorefrontLayout>
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-[#DC2626] mx-auto" />
        <h1 className="font-display text-3xl font-semibold text-[#171717]">Unauthorized Access</h1>
        <p className="text-sm text-[#737373]">
          Your current role does not have permission to access this route. Use the Demo Access Switcher or sign in with the appropriate role credentials.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/" className="px-5 py-2.5 rounded-md border border-[#171717] text-xs font-semibold">
            Return to Storefront
          </Link>
          <Link to="/demo" className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold">
            Open Demo Switcher
          </Link>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function NotFoundPage() {
  return (
    <StorefrontLayout>
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <FileWarning className="w-12 h-12 text-[#C9A34E] mx-auto" />
        <h1 className="font-display text-3xl font-semibold text-[#171717]">404 — Page Not Found</h1>
        <p className="text-sm text-[#737373]">
          The page you requested could not be found in the Maahavira Gold demonstration storefront.
        </p>
        <Link to="/" className="inline-flex px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold">
          Back to Homepage
        </Link>
      </div>
    </StorefrontLayout>
  );
}

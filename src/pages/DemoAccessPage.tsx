import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, ClipboardCheck, RotateCcw, ArrowRight } from 'lucide-react';
import { DEMO_ACCOUNTS, useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/BrandLogo';

export function DemoAccessPage() {
  const { auth, loginDemo, resetDemoData } = useStore();
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleLaunch = (role: 'customer' | 'admin' | 'employee') => {
    loginDemo(role);
    if (role === 'admin') navigate('/admin/dashboard');
    else if (role === 'employee') navigate('/employee/dashboard');
    else navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#171717] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E8E4DC]">
          <BrandLogo size="md" showParent />
          <div className="flex items-center gap-3">
            {auth && (
              <span className="text-xs text-[#737373]">
                Active Session: <strong className="text-[#171717]">{auth.name}</strong> ({auth.role})
              </span>
            )}
            <Link
              to="/"
              className="px-4 py-2 rounded-md border border-[#171717] text-xs font-semibold hover:bg-white"
            >
              Public Storefront
            </Link>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A38139] font-semibold">
            Demonstration Access Hub
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717]">
            Explore Maahavira Gold by Saroj Metal
          </h1>
          <p className="text-sm text-[#737373] max-w-2xl">
            Launch any of the three synchronized role panels with one click or inspect the demonstration credentials below. All changes persist in LocalStorage across panels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Customer Card */}
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-md bg-[#FAF8F3] border border-[#E8E4DC] flex items-center justify-center text-[#E50012]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl font-semibold">Customer Website</h2>
              <p className="text-xs text-[#737373] leading-relaxed">
                Browse the 43-product catalogue, manage cart & wishlist, test simulated checkout, track orders, and download demo invoices.
              </p>
              <div className="p-3 rounded bg-[#FAF8F3] border border-[#E8E4DC] text-[11px] font-mono-num space-y-1">
                <p>Email: {DEMO_ACCOUNTS.customer.email}</p>
                <p>Pass: {DEMO_ACCOUNTS.customer.password}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleLaunch('customer')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#E50012] hover:bg-[#C80010] text-white text-xs font-semibold"
            >
              Explore Customer Website <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Admin Card */}
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-md bg-[#FAF8F3] border border-[#E8E4DC] flex items-center justify-center text-[#A38139]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl font-semibold">Admin Dashboard</h2>
              <p className="text-xs text-[#737373] leading-relaxed">
                Full CRUD for products & prices, categories, inventory, order assignments, employees, coupons, returns, reports, and storefront settings.
              </p>
              <div className="p-3 rounded bg-[#FAF8F3] border border-[#E8E4DC] text-[11px] font-mono-num space-y-1">
                <p>Email: {DEMO_ACCOUNTS.admin.email}</p>
                <p>Pass: {DEMO_ACCOUNTS.admin.password}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleLaunch('admin')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#171717] hover:bg-[#2c2c2c] text-white text-xs font-semibold"
            >
              Open Admin Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Employee Card */}
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-md bg-[#FAF8F3] border border-[#E8E4DC] flex items-center justify-center text-[#15803D]">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl font-semibold">Employee Dashboard</h2>
              <p className="text-xs text-[#737373] leading-relaxed">
                Process assigned orders, verify packing checklists, enter courier tracking for dispatch, update stock counts, and inspect returns.
              </p>
              <div className="p-3 rounded bg-[#FAF8F3] border border-[#E8E4DC] text-[11px] font-mono-num space-y-1">
                <p>Email: {DEMO_ACCOUNTS.employee.email}</p>
                <p>Pass: {DEMO_ACCOUNTS.employee.password}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleLaunch('employee')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold"
            >
              Open Employee Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reset Demo Data */}
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs">
            <p className="font-semibold text-[#171717]">Reset Demonstration Database</p>
            <p className="text-[#737373]">
              Restore all 43 catalogue products, sample orders, stock levels, and settings back to their initial seed state.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-md bg-[#DC2626] text-white text-xs font-semibold"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-md border border-[#E8E4DC] text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#E8E4DC] hover:border-[#DC2626] text-xs font-semibold text-[#171717]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

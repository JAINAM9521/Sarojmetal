/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { ToastContainer } from './components/ToastContainer';
import { ProtectedRoute } from './components/ProtectedRoute';

// Storefront pages
import { HomePage } from './pages/storefront/HomePage';
import { ShopPage } from './pages/storefront/ShopPage';
import { ProductDetailPage } from './pages/storefront/ProductDetailPage';
import { CartPage } from './pages/storefront/CartPage';
import { CheckoutPage } from './pages/storefront/CheckoutPage';
import { OrderSuccessPage } from './pages/storefront/OrderSuccessPage';
import {
  AboutPage,
  CataloguePage,
  ContactPage,
  DraftPolicyPage,
  FaqPage,
  NotFoundPage,
  UnauthorizedPage,
} from './pages/storefront/InfoPages';

// Auth & Demo Switcher
import { DemoAccessPage } from './pages/DemoAccessPage';
import { ForgotPasswordPage, RegisterPage, RoleLoginPage } from './pages/auth/AuthPages';

// Customer Account Panel
import {
  AccountAddressesPage,
  AccountInvoicesPage,
  AccountNotificationsPage,
  AccountOrderDetailPage,
  AccountOrdersPage,
  AccountOverviewPage,
  AccountProfilePage,
  AccountReturnsPage,
  AccountWishlistPage,
} from './pages/account/CustomerAccountPages';

// Admin Panel
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import {
  AdminCategoriesPage,
  AdminCollectionsPage,
  AdminInventoryPage,
  AdminProductFormPage,
  AdminProductsPage,
} from './pages/admin/AdminCatalogPages';
import {
  AdminCustomersPage,
  AdminEmployeesPage,
  AdminInvoicesPage,
  AdminOrderDetailPage,
  AdminOrdersPage,
  AdminPaymentsPage,
  AdminShippingPage,
} from './pages/admin/AdminOrdersAndOpsPages';
import {
  AdminCouponsPage,
  AdminNotificationsPage,
  AdminReportsPage,
  AdminReturnsPage,
  AdminSettingsPage,
  AdminWebsiteSettingsPage,
} from './pages/admin/AdminGrowthAndSettingsPages';

// Employee Panel
import {
  EmployeeDashboardPage,
  EmployeeInventoryPage,
  EmployeeInvoicesPage,
  EmployeeNotificationsPage,
  EmployeeOrderDetailPage,
  EmployeeOrdersPage,
  EmployeePackingOrDispatchPage,
  EmployeeProductsPage,
  EmployeeProfilePage,
  EmployeeReturnsPage,
} from './pages/employee/EmployeePages';

const PRIVACY_SECTIONS = [
  {
    heading: '1. Demonstration Scope & Local Storage',
    body: 'This storefront demonstrates customer account flows using browser LocalStorage. Do not enter real sensitive financial credentials or confidential personal records.',
  },
  {
    heading: '2. Information Collected in Demo Flows',
    body: 'Name, email, phone number, and delivery addresses entered during checkout or profile editing remain local to your browser session until cleared or reset via the Demo Switcher.',
  },
  {
    heading: '3. Production Policy Placeholder',
    body: 'Before commercial launch, replace this draft policy with legal privacy terms approved by Saroj Metal (Mumbai, India).',
  },
];

const TERMS_SECTIONS = [
  {
    heading: '1. Retail Demonstration Pricing',
    body: 'All prices in Indian Rupees (INR), discounts, and stock quantities displayed on this demonstration site are editable sample values and do not represent binding retail quotes from Saroj Metal.',
  },
  {
    heading: '2. Catalogue Specifications',
    body: 'Measurements, capacities, steel gauges, and set contents reflect the Maahavira Gold by Saroj Metal product leaflet; select items include verification notices where leaflet text appears ambiguous.',
  },
  {
    heading: '3. Simulated Transactions',
    body: 'All UPI, card, net banking, and cash-on-delivery interactions are simulated for demonstration purposes only.',
  },
];

const SHIPPING_SECTIONS = [
  {
    heading: '1. Demonstration Dispatch & Courier Tracking',
    body: 'Standard and Express shipping options, complimentary shipping thresholds, and delivery estimates are configurable from the Admin Panel and fulfilled via the Employee Dispatch queue.',
  },
  {
    heading: '2. Packaging Verification',
    body: 'Assigned employees verify each item in the packing checklist prior to entering simulated courier tracking details.',
  },
];

const RETURN_SECTIONS = [
  {
    heading: '1. Return & Cancellation Requests',
    body: 'Customers can submit simulated cancellation requests on early-stage orders or return requests on delivered orders from their Account panel.',
  },
  {
    heading: '2. Inspection & Refund Workflow',
    body: 'Employees record physical receipt and inspection notes, while only the Admin can approve/reject requests, trigger inventory restocking, and mark simulated refunds.',
  },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Storefront */}
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage mode="shop" />} />
          <Route path="/collections" element={<ShopPage mode="collections" />} />
          <Route path="/collections/:slug" element={<ShopPage mode="collections" />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/new-arrivals" element={<ShopPage mode="new-arrivals" />} />
          <Route path="/search" element={<ShopPage mode="search" />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success/:id" element={<OrderSuccessPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/catalogue" element={<CataloguePage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route
            path="/privacy-policy"
            element={<DraftPolicyPage title="Privacy Policy (Draft Demonstration Policy)" sections={PRIVACY_SECTIONS} />}
          />
          <Route
            path="/terms"
            element={<DraftPolicyPage title="Terms & Conditions (Draft Demonstration Policy)" sections={TERMS_SECTIONS} />}
          />
          <Route
            path="/shipping-policy"
            element={<DraftPolicyPage title="Shipping Policy (Draft Demonstration Policy)" sections={SHIPPING_SECTIONS} />}
          />
          <Route
            path="/return-policy"
            element={<DraftPolicyPage title="Return & Refund Policy (Draft Demonstration Policy)" sections={RETURN_SECTIONS} />}
          />

          {/* Auth & Demo Hub */}
          <Route path="/login" element={<RoleLoginPage role="customer" />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/admin/login" element={<RoleLoginPage role="admin" />} />
          <Route path="/employee/login" element={<RoleLoginPage role="employee" />} />
          <Route path="/demo" element={<DemoAccessPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Customer Account Panel */}
          <Route
            path="/account"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/orders"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/orders/:id"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountOrderDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/wishlist"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountWishlistPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/addresses"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountAddressesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/invoices"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountInvoicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/returns"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountReturnsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/notifications"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountNotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/profile"
            element={
              <ProtectedRoute allowedRole="customer">
                <AccountProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Admin / Owner Panel */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products/new"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminProductFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products/:id/edit"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminProductFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminCategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/collections"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminCollectionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inventory"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminInventoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders/:id"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminOrderDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminCustomersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/employees"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminEmployeesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminPaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/invoices"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminInvoicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/shipping"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminShippingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/returns"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminReturnsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/coupons"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminCouponsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/website"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminWebsiteSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminNotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Employee Portal */}
          <Route path="/employee" element={<Navigate to="/employee/dashboard" replace />} />
          <Route
            path="/employee/dashboard"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/orders"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/orders/:id"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeOrderDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/packing"
            element={
              <ProtectedRoute allowedRole="employee" requiredEmployeePermission="canPackOrders">
                <EmployeePackingOrDispatchPage mode="packing" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/dispatch"
            element={
              <ProtectedRoute allowedRole="employee" requiredEmployeePermission="canDispatchOrders">
                <EmployeePackingOrDispatchPage mode="dispatch" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/products"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/inventory"
            element={
              <ProtectedRoute allowedRole="employee" requiredEmployeePermission="canUpdateStock">
                <EmployeeInventoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/invoices"
            element={
              <ProtectedRoute allowedRole="employee" requiredEmployeePermission="canViewInvoices">
                <EmployeeInvoicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/returns"
            element={
              <ProtectedRoute allowedRole="employee" requiredEmployeePermission="canHandleReturns">
                <EmployeeReturnsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/notifications"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeNotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/profile"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </StoreProvider>
  );
}

'use client';

import { useContext } from 'react';
import { AppProvider, AppContext } from '../lib/store';
import LoginPage from '../components/login';
import { AppLayout } from '../components/shell';
import DashboardPage from '../components/dashboard';
import CustomersPage from '../components/customers';
import SamplesPage from '../components/samples';
import ProductsPage from '../components/products';
import SettingsPage from '../components/settings';

function LoadingScreen() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', gap: 14 }}>
      <div className="spinner" />
      <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 600 }}>טוען נתונים...</div>
    </div>
  );
}

function Root() {
  const { isLoggedIn, currentPage, loading, authReady } = useContext(AppContext);

  if (!authReady) return null; // brief flash-prevention while session resolves

  if (!isLoggedIn) return <LoginPage />;

  const PAGES = {
    dashboard: <DashboardPage />,
    customers: <CustomersPage />,
    samples: <SamplesPage />,
    products: <ProductsPage />,
    settings: <SettingsPage />,
  };

  return (
    <AppLayout>
      {loading ? <LoadingScreen /> : (PAGES[currentPage] || <DashboardPage />)}
    </AppLayout>
  );
}

export default function Page() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  );
}

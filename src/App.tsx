import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { QRProvider } from './contexts/QRContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ScanQRPage } from './pages/ScanQRPage';
import { MyQRsPage } from './pages/MyQRsPage';
import { SettingsPage } from './pages/SettingsPage';
import { PublicRedirectPage } from './pages/PublicRedirectPage';

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main>{children}</main>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <QRProvider>
          <BrowserRouter>
            <Routes>
              {/* Public dynamic redirect endpoint */}
              <Route path="/r/:qrId" element={<PublicRedirectPage />} />

              {/* Authenticated routes */}
              <Route
                path="/"
                element={
                  <ProtectedLayout>
                    <DashboardPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/scan"
                element={
                  <ProtectedLayout>
                    <ScanQRPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/qrs"
                element={
                  <ProtectedLayout>
                    <MyQRsPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedLayout>
                    <SettingsPage />
                  </ProtectedLayout>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </QRProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;

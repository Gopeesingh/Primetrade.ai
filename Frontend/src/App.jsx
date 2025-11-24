import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useAuth as useAuthHook } from './hooks/useAuth';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import Dashboard from './components/Dashboard';

const AppContent = () => {
  const { user, loading } = useAuthHook();
  const [page, setPage] = useState('login');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (user) {
    return (
      <Dashboard onLogout={() => setPage('login')} />
    );
  }

  return (
    <>
      {page === 'login' && (
        <LoginPage
          onSwitchToRegister={() => setPage('register')}
          onLoginSuccess={() => setPage('dashboard')}
        />
      )}
      {page === 'register' && (
        <RegisterPage
          onSwitchToLogin={() => setPage('login')}
          onRegisterSuccess={() => setPage('dashboard')}
        />
      )}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

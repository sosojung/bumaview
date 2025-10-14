import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MainContent } from './components/MainContent';
import { QuestionDetail } from './components/QuestionDetail';
import { AdminPanel } from './components/AdminPanel';
import { Dashboard } from './components/Dashboard';
import { AuthModal } from './components/AuthModal';
import { CommunityBoard } from './components/CommunityBoard';

type ViewType = 'main' | 'detail' | 'admin' | 'dashboard' | 'community';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('main');
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(
    null
  );
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setCurrentView('main');
  };

  const handleViewChange = (view: ViewType) => {
    if (
      (view === 'admin' && user?.role !== 'admin') ||
      (view === 'dashboard' && !user)
    ) {
      setShowAuthModal(true);
      return;
    }
    setCurrentView(view);
  };

  const handleCompanySelect = (companyId: number) => {
    // For now, we'll just stay on main view and let MainContent handle company filtering
    // This could be enhanced later if needed
  };

  const handleQuestionSelect = (questionId: number) => {
    setSelectedQuestionId(questionId);
    setCurrentView('detail');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'main':
        return (
          <MainContent
            user={user}
            searchQuery={searchQuery}
            onQuestionSelect={handleQuestionSelect}
            onCompanySelect={handleCompanySelect}
          />
        );
      case 'detail':
        return (
          <QuestionDetail
            questionId={selectedQuestionId}
            user={user}
            onBack={() => setCurrentView('main')}
          />
        );
      case 'admin':
        return <AdminPanel user={user} />;
      case 'dashboard':
        return <Dashboard user={user} />;
      case 'community':
        return <CommunityBoard user={user} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        user={user}
        currentView={currentView}
        onViewChange={handleViewChange}
        onLogin={() => setShowAuthModal(true)}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="container mx-auto px-4 py-8">{renderContent()}</main>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onLogin={handleLogin}
        />
      )}
    </div>
  );
}

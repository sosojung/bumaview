import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MainContent } from './components/MainContent';
import { QuestionDetail } from './components/QuestionDetail';
import { QuestionList } from './components/QuestionList';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { CommunityBoard } from './components/CommunityBoard';
import { MyPage } from './components/MyPage';

type ViewType = 'main' | 'detail' | 'admin' | 'community' | 'mypage' | 'companies';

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
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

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
    if (view === 'admin' && user?.role !== 'admin') {
      setShowAuthModal(true);
      return;
    }
    setCurrentView(view);
  };

  const handleCompanySelect = (companyId: number) => {
    setSelectedCompanyId(companyId);
    // 메인 뷰는 유지하되, 선택된 회사의 질문 목록을 보여줌
  };

  const handleQuestionSelect = (questionId: number) => {
    setSelectedQuestionId(questionId);
    setCurrentView('detail');
  };

  const handleBackToMain = () => {
    setSelectedCompanyId(null);
    setCurrentView('main');
  };

  const handleDataRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const renderContent = () => {
    // 회사가 선택된 경우, 해당 회사의 질문 목록을 보여줌
    if (selectedCompanyId !== null && currentView === 'main') {
      return (
        <div>
          <button
            onClick={handleBackToMain}
            className="mb-4 flex items-center text-blue-600 hover:text-blue-700"
          >
            <span className="mr-2">←</span>
            회사 목록으로 돌아가기
          </button>
          <QuestionList
            key={refreshKey}
            companyId={selectedCompanyId}
            onQuestionSelect={handleQuestionSelect}
            user={user}
          />
        </div>
      );
    }

    switch (currentView) {
      case 'main':
        return (
          <MainContent
            key={refreshKey}
            user={user}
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
        return <AdminPanel user={user} onDataChange={handleDataRefresh} />;
      case 'community':
        return <CommunityBoard user={user} />;
      case 'mypage':
        if (!user) {
          setShowAuthModal(true);
          setCurrentView('main');
          return null;
        }
        return <MyPage user={user} onQuestionSelect={handleQuestionSelect} />;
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

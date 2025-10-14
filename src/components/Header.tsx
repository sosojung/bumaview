import React from 'react';
import { Search, User, LogOut, Home, FileText, BarChart3, Users, Shield } from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

interface HeaderProps {
  user: User | null;
  currentView: string;
  onViewChange: (view: any) => void;
  onLogin: () => void;
  onLogout: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function Header({ 
  user, 
  currentView, 
  onViewChange, 
  onLogin, 
  onLogout,
  searchQuery,
  onSearchChange 
}: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <div 
              className="flex items-center cursor-pointer"
              onClick={() => onViewChange('companies')}
            >
              <div className="bg-blue-600 text-white rounded-lg p-2 mr-3">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold text-gray-900">부마뷰</span>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-6">
              <button
                onClick={() => onViewChange('main')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                  currentView === 'main' 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>면접 질문</span>
              </button>

              <button
                onClick={() => onViewChange('community')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                  currentView === 'community' 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>커뮤니티</span>
              </button>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="회사명, 직무, 질문 내용 검색..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                {user.role === 'admin' && (
                  <button
                    onClick={() => onViewChange('admin')}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                      currentView === 'admin' 
                        ? 'bg-red-50 text-red-600' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>관리자</span>
                  </button>
                )}
                
                <button
                  onClick={() => onViewChange('dashboard')}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                    currentView === 'dashboard' 
                      ? 'bg-green-50 text-green-600' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>대시보드</span>
                </button>

                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1 text-gray-700">
                    <User className="w-4 h-4" />
                    <span className="text-sm">{user.name}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={onLogin}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                로그인
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
import React from 'react';
import { User, LogOut, Home, FileText, Users, Shield, FolderOpen } from 'lucide-react';

type ViewType = 'main' | 'detail' | 'admin' | 'community' | 'mypage' | 'companies';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

interface HeaderProps {
  user: User | null;
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  onLogin: () => void;
  onLogout: () => void;
}

export function Header({ 
  user, 
  currentView, 
  onViewChange, 
  onLogin, 
  onLogout 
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

              {user && (
                <button
                  onClick={() => onViewChange('mypage')}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                    currentView === 'mypage' 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>마이페이지</span>
                </button>
              )}
            </nav>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4 ml-auto">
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
import React, { useState } from 'react';
import { Filter, List, Building2, Briefcase } from 'lucide-react';
import { QuestionList } from './QuestionList';
import { CompanyGrid } from './CompanyGrid';
import { JobGrid } from './JobGrid';

type FilterType = 'all' | 'company' | 'job';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

interface MainContentProps {
  user: User | null;
  searchQuery: string;
  onQuestionSelect: (questionId: number) => void;
  onCompanySelect: (companyId: number) => void;
}

export function MainContent({ user, searchQuery, onQuestionSelect, onCompanySelect }: MainContentProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const filterOptions = [
    { 
      id: 'all' as FilterType, 
      label: '전체', 
      icon: List,
      description: '모든 면접 질문'
    },
    { 
      id: 'company' as FilterType, 
      label: '회사별', 
      icon: Building2,
      description: '회사별 면접 질문'
    },
    { 
      id: 'job' as FilterType, 
      label: '직무별', 
      icon: Briefcase,
      description: '직무별 면접 질문'
    }
  ];

  const renderFilteredContent = () => {
    switch (activeFilter) {
      case 'all':
        return (
          <QuestionList
            companyId={null}
            onQuestionSelect={onQuestionSelect}
            searchQuery={searchQuery}
            user={user}
          />
        );
      case 'company':
        return (
          <CompanyGrid
            onCompanySelect={onCompanySelect}
            searchQuery={searchQuery}
          />
        );
      case 'job':
        return (
          <JobGrid
            onQuestionSelect={onQuestionSelect}
            searchQuery={searchQuery}
            user={user}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          면접 질문 데이터베이스
        </h1>
        <p className="text-lg text-gray-600">
          원하는 방식으로 면접 질문을 탐색해보세요
        </p>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {filterOptions.map((option) => {
          const Icon = option.icon;
          const isActive = activeFilter === option.id;
          
          return (
            <button
              key={option.id}
              onClick={() => setActiveFilter(option.id)}
              className={`flex flex-col items-center space-y-2 p-6 rounded-xl border-2 transition-all duration-200 min-w-[160px] ${
                isActive
                  ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-lg transform -translate-y-1'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:shadow-md'
              }`}
            >
              <Icon className={`w-8 h-8 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
              <div className="text-center">
                <div className={`font-semibold ${isActive ? 'text-blue-700' : 'text-gray-900'}`}>
                  {option.label}
                </div>
                <div className={`text-sm ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                  {option.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Indicator */}
      <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
        <Filter className="w-4 h-4" />
        <span>
          현재 보기: <span className="font-medium text-gray-700">
            {filterOptions.find(opt => opt.id === activeFilter)?.label}
          </span>
        </span>
      </div>

      {/* Content */}
      <div className="mt-8">
        {renderFilteredContent()}
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Building2, MapPin, TrendingUp, Users } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { getCompanies } from '../api/user';

interface Company {
  id: number;
  name: string;
  logo: string;
  question_count: number;
  job_count: number;
  industry?: string;  // Optional: 백엔드에서 제공하지 않을 수 있음
  location?: string;  // Optional: 백엔드에서 제공하지 않을 수 있음
  size?: string;      // Optional: 백엔드에서 제공하지 않을 수 있음
}

interface CompanyGridProps {
  onCompanySelect: (companyId: number) => void;
  searchQuery: string;
}

export function CompanyGrid({ onCompanySelect, searchQuery }: CompanyGridProps) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [sortBy, setSortBy] = useState<'name' | 'questions_count' | 'recent'>('questions_count');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCompanies = async () => {
      setLoading(true);

      try {
        // 실제 API 호출
        const response = await getCompanies({
          sort: sortBy === 'questions_count' ? 'questions_count' : 'name'
        });

        setCompanies(response.companies);
      } catch (error) {
        console.error('회사 목록 로드 실패:', error);
        const errorMessage = error instanceof Error ? error.message : '회사 목록을 불러오는데 실패했습니다.';
        alert(errorMessage);
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    };

    loadCompanies();
  }, [sortBy]);

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (company.industry && company.industry.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'questions_count':
        return b.question_count - a.question_count;
      case 'recent':
        return b.id - a.id;
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-white rounded-xl border p-6 animate-pulse">
              <div className="w-16 h-16 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">회사별 면접 질문</h1>
          <p className="text-gray-600 mt-1">
            {filteredCompanies.length}개 회사의 면접 질문을 확인해보세요
          </p>
        </div>
        
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="questions_count">질문 많은 순</option>
          <option value="name">이름순</option>
          <option value="recent">최신순</option>
        </select>
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedCompanies.map((company) => (
          <div
            key={company.id}
            onClick={() => onCompanySelect(company.id)}
            className="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all duration-200 transform hover:-translate-y-1"
          >
            {/* Company Logo & Name */}
            <div className="flex items-start space-x-4 mb-4">
              <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                <ImageWithFallback
                  src={company.logo}
                  alt={`${company.name} 로고`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">
                  {company.name}
                </h3>
                <p className="text-sm text-gray-500 mb-2">{company.industry}</p>
                <div className="flex items-center text-xs text-gray-400">
                  <MapPin className="w-3 h-3 mr-1" />
                  <span>{company.location}</span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-blue-600">
                  <Building2 className="w-4 h-4 mr-1" />
                  <span>면접 질문</span>
                </div>
                <span className="font-semibold text-blue-600">
                  {company.question_count}개
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-green-600">
                  <Users className="w-4 h-4 mr-1" />
                  <span>채용 직무</span>
                </div>
                <span className="font-semibold text-green-600">
                  {company.job_count}개
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-purple-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  <span>기업 규모</span>
                </div>
                <span className="font-semibold text-purple-600">
                  {company.size}
                </span>
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <button className="w-full bg-blue-50 text-blue-600 py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
                질문 보기
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredCompanies.length === 0 && !loading && (
        <div className="text-center py-12">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            검색 결과가 없습니다
          </h3>
          <p className="text-gray-500">
            다른 검색어로 시도해보세요
          </p>
        </div>
      )}
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Article } from '../types';
import { dbService } from '../services/db';
import { Button } from './Button';
import { PdfThumbnail } from './PdfThumbnail';

interface HomeProps {
  onOpenAdmin: () => void;
  onOpenArticle: (article: Article) => void;
}

const ITEMS_PER_PAGE = 5;

export const Home: React.FC<HomeProps> = ({ onOpenAdmin, onOpenArticle }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [recentArticles, setRecentArticles] = useState<Article[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [categories, setCategories] = useState<string[]>(['全部']);
  const [loading, setLoading] = useState(true);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await dbService.getAllArticles();
        setArticles(data);
        
        // Get top 5 recent articles for the slider
        const sorted = [...data].sort((a, b) => b.uploadDate - a.uploadDate);
        setRecentArticles(sorted.slice(0, 5));
        
        const uniqueCategories = Array.from(new Set(data.map(a => a.category))).sort();
        setCategories(['全部', ...uniqueCategories]);
      } catch (error) {
        console.error("Error loading articles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Reset to page 1 when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory]);

  // Filter Logic
  const filteredArticles = selectedCategory === '全部' 
    ? articles 
    : articles.filter(a => a.category === selectedCategory);

  // Pagination Logic
  const totalPages = Math.ceil(filteredArticles.length / ITEMS_PER_PAGE);
  const paginatedArticles = filteredArticles.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">
                江
              </div>
              <span className="font-bold text-xl text-slate-800 tracking-tight">新江湖观点</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={onOpenAdmin}
                className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                </svg>
                管理文库
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Featured / Recent Section - WeChat Style Horizontal Scroll */}
      {!loading && recentArticles.length > 0 && (
        <div className="bg-white border-b border-slate-100 pt-8 pb-10">
             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    最新发布
                </h2>
             </div>
             
             {/* Horizontal Scroll Container */}
             <div className="flex overflow-x-auto pb-6 px-4 sm:px-6 lg:px-8 gap-5 snap-x snap-mandatory scrollbar-hide">
                {recentArticles.map((article) => (
                    <div 
                        key={article.id} 
                        onClick={() => onOpenArticle(article)}
                        className="flex-none snap-center w-[85vw] sm:w-[480px] bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden cursor-pointer group transition-transform hover:-translate-y-1 duration-300 flex flex-col"
                    >
                        {/* 16:9 Image Container */}
                        <div className="aspect-video w-full relative bg-slate-100 overflow-hidden">
                             {/* Background Blur Layer (Fills the gap for narrow docs) */}
                             <PdfThumbnail 
                                fileBlob={article.fileBlob} 
                                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-40 scale-110" 
                             />
                             
                             {/* Foreground Content Layer (Shows full doc) */}
                             <div className="absolute inset-0 p-3 flex items-center justify-center">
                                <PdfThumbnail 
                                    fileBlob={article.fileBlob} 
                                    className="h-full w-auto object-contain shadow-lg rounded-sm bg-white" 
                                />
                             </div>
                        </div>

                        {/* Text Content Section - Light Background */}
                        <div className="bg-white p-5 flex flex-col justify-center flex-1 border-t border-slate-50">
                            <div className="flex items-center justify-between mb-2">
                                <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[11px] font-bold">
                                    {article.category}
                                </span>
                                <span className="text-xs text-slate-400">
                                    {new Date(article.uploadDate).toLocaleDateString()}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                                {article.title}
                            </h3>
                        </div>
                    </div>
                ))}
             </div>
        </div>
      )}

      {/* Filter Section */}
      <div className="bg-slate-50 py-6 px-4 sm:px-6 lg:px-8 mt-4">
        <div className="max-w-5xl mx-auto">
             <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-blue-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                    </svg>
                    全部文章
                </h2>
                <span className="text-xs font-semibold text-slate-400">共 {filteredArticles.length} 篇</span>
             </div>

            {/* Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide mb-4">
                {categories.map(cat => (
                <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`
                    whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 border
                    ${selectedCategory === cat 
                        ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-white'}
                    `}
                >
                    {cat}
                </button>
                ))}
            </div>
        </div>
      </div>

      {/* Article List Content (Simplified) */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-20">
        {loading ? (
           <div className="flex justify-center items-center h-40 text-slate-400 gap-2">
             <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
             <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
             <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
           </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-200">
            <h3 className="text-xl font-bold text-slate-900">暂无文章</h3>
            <div className="mt-8">
                <Button onClick={onOpenAdmin} className="shadow-lg shadow-blue-600/20">立即上传</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Simplified List View */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {paginatedArticles.map(article => (
                    <div 
                        key={article.id}
                        onClick={() => onOpenArticle(article)}
                        className="group flex items-center justify-between p-4 sm:px-6 border-b border-slate-100 last:border-0 hover:bg-blue-50/50 cursor-pointer transition-colors"
                    >
                        <div className="flex items-center gap-3 overflow-hidden">
                             <div className="min-w-[32px] w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                    <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625zM7.5 15a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5A.75.75 0 017.5 15zm.75 2.25a.75.75 0 000 1.5H12a.75.75 0 000-1.5H8.25z" clipRule="evenodd" />
                                    <path d="M12.971 1.816A5.23 5.23 0 0114.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 013.434 1.279 9.768 9.768 0 00-6.963-6.963z" />
                                </svg>
                             </div>
                             <h3 className="text-base font-medium text-slate-700 group-hover:text-blue-700 truncate transition-colors">
                                {article.title}
                             </h3>
                        </div>
                        
                        <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-500 text-xs font-medium group-hover:bg-white group-hover:shadow-sm transition-all">
                                {article.category}
                            </span>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-slate-300 group-hover:text-blue-400 transition-colors">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                    <div className="flex items-center gap-2 bg-white p-2 rounded-full shadow-sm border border-slate-200">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            disabled={currentPage === 1}
                            onClick={() => handlePageChange(currentPage - 1)}
                            className="rounded-full w-10 h-10 p-0 flex items-center justify-center text-slate-500 hover:text-slate-900"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                        </Button>
                        
                        <div className="flex items-center px-2 gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    className={`w-8 h-8 rounded-full text-sm font-bold transition-all ${
                                        currentPage === page 
                                        ? 'bg-slate-800 text-white' 
                                        : 'text-slate-500 hover:bg-slate-100'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>

                        <Button 
                            variant="ghost" 
                            size="sm" 
                            disabled={currentPage === totalPages}
                            onClick={() => handlePageChange(currentPage + 1)}
                            className="rounded-full w-10 h-10 p-0 flex items-center justify-center text-slate-500 hover:text-slate-900"
                        >
                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                        </Button>
                    </div>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
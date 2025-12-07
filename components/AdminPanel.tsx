import React, { useState, useEffect } from 'react';
import { Article } from '../types';
import { dbService } from '../services/db';
import { Button } from './Button';

interface AdminPanelProps {
  onBack: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBack }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  
  // Form State
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const data = await dbService.getAllArticles();
      setArticles(data);
    } catch (e) {
      console.error("Failed to load articles", e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        alert('仅允许上传 PDF 文件。');
        return;
      }
      setFile(selectedFile);
      // Auto-fill title if empty
      if (!title) {
        setTitle(selectedFile.name.replace('.pdf', ''));
      }
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title || !category) return;

    setIsUploading(true);
    try {
      const newArticle: Article = {
        id: crypto.randomUUID(),
        title,
        category: category.trim(),
        description: description.trim(),
        uploadDate: Date.now(),
        fileBlob: file
      };

      await dbService.addArticle(newArticle);
      
      // Reset form
      setFile(null);
      setTitle('');
      setCategory('');
      setDescription('');
      
      // Reload list
      await loadArticles();
    } catch (error) {
      console.error("Upload failed", error);
      alert("上传文章失败。");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("确定要删除这篇文章吗？")) {
      await dbService.deleteArticle(id);
      loadArticles();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8 pb-20">
        <div className="flex items-center justify-between">
          <div>
             <h2 className="text-2xl font-bold text-slate-800">内容后台管理</h2>
             <p className="text-slate-500 text-sm mt-1">管理您的 PDF 文库资源</p>
          </div>
          <Button variant="secondary" onClick={onBack} className="bg-white shadow-sm border-slate-200">
             ← 返回首页
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Upload Section */}
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm">1</span>
                        上传新文章
                    </h3>
                    <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">PDF 文件</label>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 hover:border-blue-400 transition-colors">
                            {file ? (
                                <div className="text-center p-2">
                                    <p className="text-sm font-medium text-slate-800 break-all">{file.name}</p>
                                    <p className="text-xs text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <svg className="w-8 h-8 mb-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                                    <p className="text-xs text-slate-500">点击上传 PDF</p>
                                </div>
                            )}
                            <input type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} required />
                        </label>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">文章标题</label>
                        <input 
                        type="text" 
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white"
                        placeholder="请输入标题"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">分类</label>
                        <input 
                        type="text" 
                        required
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        list="categories-list"
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white"
                        placeholder="例如：科技"
                        />
                        <datalist id="categories-list">
                        {Array.from(new Set(articles.map(a => a.category))).map(c => (
                            <option key={c} value={c} />
                        ))}
                        </datalist>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">简介描述</label>
                        <textarea 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white resize-none"
                        rows={3}
                        placeholder="请输入简短摘要..."
                        />
                    </div>

                    <div className="pt-2">
                        <Button type="submit" isLoading={isUploading} disabled={!file} className="w-full shadow-lg shadow-blue-500/20">
                        确认发布
                        </Button>
                    </div>
                    </form>
                </div>
            </div>

            {/* List Section */}
            <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-sm">2</span>
                            已发布文章
                        </h3>
                        <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">{articles.length} 篇</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                    {articles.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="inline-block p-4 rounded-full bg-slate-50 text-slate-300 mb-4">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                            </div>
                            <p className="text-slate-500">暂无文章，请在左侧上传。</p>
                        </div>
                    ) : (
                        articles.map(article => (
                        <div key={article.id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                            <div className="flex-1 min-w-0 pr-6">
                            <div className="flex items-center gap-3 mb-1">
                                <h4 className="text-base font-semibold text-slate-900 truncate">{article.title}</h4>
                                <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">{article.category}</span>
                            </div>
                            <p className="text-sm text-slate-500 truncate">{article.description || "无描述"}</p>
                            <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-2">
                                <span>ID: {article.id.slice(0,8)}...</span>
                                <span>•</span>
                                <span>{new Date(article.uploadDate).toLocaleString()}</span>
                            </p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(article.id)} className="text-slate-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </Button>
                        </div>
                        ))
                    )}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
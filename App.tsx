import React, { useState } from 'react';
import { ViewState, Article } from './types';
import { Home } from './components/Home';
import { AdminPanel } from './components/AdminPanel';
import { ArticleReader } from './components/ArticleReader';
import { LoginPanel } from './components/LoginPanel';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);

  const handleOpenArticle = (article: Article) => {
    setCurrentArticle(article);
    setView('READER');
  };

  const handleBackToHome = () => {
    setCurrentArticle(null);
    setView('HOME');
  };

  return (
    <>
      {view === 'HOME' && (
        <Home 
          onOpenAdmin={() => setView('LOGIN')} 
          onOpenArticle={handleOpenArticle}
        />
      )}
      
      {view === 'LOGIN' && (
        <LoginPanel 
            onLoginSuccess={() => setView('ADMIN')} 
            onBack={() => setView('HOME')} 
        />
      )}
      
      {view === 'ADMIN' && (
        <AdminPanel onBack={() => setView('HOME')} />
      )}

      {view === 'READER' && currentArticle && (
        <ArticleReader 
          article={currentArticle} 
          onBack={handleBackToHome} 
        />
      )}
    </>
  );
};

export default App;
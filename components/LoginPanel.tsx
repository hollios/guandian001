import React, { useState } from 'react';
import { Button } from './Button';

interface LoginPanelProps {
  onLoginSuccess: () => void;
  onBack: () => void;
}

export const LoginPanel: React.FC<LoginPanelProps> = ({ onLoginSuccess, onBack }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'qazxsw6971') {
      onLoginSuccess();
    } else {
      setError('密码错误，请重试');
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 px-8 py-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg mx-auto mb-3">
                江
            </div>
            <h2 className="text-xl font-bold text-white tracking-wide">管理员登录</h2>
            <p className="text-slate-400 text-sm mt-1">请输入访问密码进入后台</p>
        </div>

        {/* Form */}
        <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                        访问密码
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                        }}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white text-lg"
                        placeholder="••••••••"
                        autoFocus
                    />
                    {error && (
                        <p className="text-red-500 text-sm mt-2 flex items-center gap-1 animate-pulse">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {error}
                        </p>
                    )}
                </div>

                <div className="space-y-3">
                    <Button 
                        type="submit" 
                        className="w-full py-3 text-base shadow-lg shadow-blue-500/20"
                    >
                        验证身份
                    </Button>
                    <button 
                        type="button"
                        onClick={onBack}
                        className="w-full py-3 text-sm text-slate-500 hover:text-slate-800 transition-colors font-medium"
                    >
                        返回首页
                    </button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};
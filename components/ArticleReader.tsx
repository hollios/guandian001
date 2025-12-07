import React, { useState, useEffect, useRef } from 'react';
import { Article } from '../types';

interface ArticleReaderProps {
  article: Article;
  onBack: () => void;
}

export const ArticleReader: React.FC<ArticleReaderProps> = ({ article, onBack }) => {
  const [pdfUrl, setPdfUrl] = useState<string>('');
  
  // PDF Rendering State
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.0);
  const [isPdfLoading, setIsPdfLoading] = useState(true);
  const [renderError, setRenderError] = useState(false);

  // 1. Initialize PDF URL
  useEffect(() => {
    const url = URL.createObjectURL(article.fileBlob);
    setPdfUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [article]);

  // 2. Load PDF Document using PDF.js
  useEffect(() => {
    if (!pdfUrl) return;

    const loadPdf = async () => {
      try {
        setIsPdfLoading(true);
        setRenderError(false);
        // @ts-ignore - pdfjsLib is loaded via script tag in index.html
        const loadingTask = window.pdfjsLib.getDocument(pdfUrl);
        const doc = await loadingTask.promise;
        
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNum(1);
        
        // Initial fit calculation will happen in the next effect when pdfDoc is set
      } catch (err) {
        console.error("Error loading PDF:", err);
        setRenderError(true);
      } finally {
        setIsPdfLoading(false);
      }
    };

    loadPdf();
  }, [pdfUrl]);

  // 3. Auto-Fit Logic (Executes when doc loads or window resizes)
  const fitToScreen = async () => {
    if (!pdfDoc || !containerRef.current) return;
    try {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1 });
      const container = containerRef.current;
      
      // Calculate available space (subtracting some padding)
      const availableWidth = container.clientWidth - 32; 
      const availableHeight = container.clientHeight - 32;

      // Calculate scale to fit fully within the container (contain)
      const widthScale = availableWidth / viewport.width;
      const heightScale = availableHeight / viewport.height;
      
      // Use the smaller scale to ensure full visibility
      const bestScale = Math.min(widthScale, heightScale);
      
      // Limit max zoom for very large screens to avoid blurriness, but ensure at least reasonably visible
      setScale(Math.min(bestScale, 2.5));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if(pdfDoc) {
      fitToScreen();
      window.addEventListener('resize', fitToScreen);
      return () => window.removeEventListener('resize', fitToScreen);
    }
  }, [pdfDoc, pageNum]); // Recalculate if page dimensions change

  // 4. Render Page
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let renderTask: any = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current!;
        const context = canvas.getContext('2d');

        if (context) {
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          const renderContext = {
            canvasContext: context,
            viewport: viewport,
          };
          
          renderTask = page.render(renderContext);
          await renderTask.promise;
        }
      } catch (err: any) {
        if (err.name !== 'RenderingCancelledException') {
          console.error("Render error:", err);
        }
      }
    };

    renderPage();

    return () => {
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNum, scale]);

  const changePage = (offset: number) => {
    const newPage = Math.min(Math.max(1, pageNum + offset), numPages);
    if(newPage !== pageNum) {
        setPageNum(newPage);
    }
  };

  const changeScale = (delta: number) => {
    setScale(prev => Math.max(0.2, Math.min(4.0, prev + delta)));
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col h-screen w-screen bg-slate-900 overflow-hidden text-white">
      {/* Top Header - Floating style */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/70 to-transparent pointer-events-none">
        <div className="flex items-center justify-between pointer-events-auto">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-white/10 hover:bg-white/20 transition-all text-sm font-medium"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            返回列表
          </button>
          <div className="hidden md:block text-sm font-medium text-white/90 bg-black/40 px-4 py-2 rounded-full backdrop-blur-md border border-white/10 max-w-md truncate">
             {article.title}
          </div>
          <div className="w-10"></div> {/* Spacer for symmetry */}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center relative overflow-hidden" ref={containerRef}>
        
        {/* Click zones for easy navigation */}
        <div className="absolute inset-y-0 left-0 w-1/6 z-10 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => changePage(-1)} title="上一页"></div>
        <div className="absolute inset-y-0 right-0 w-1/6 z-10 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => changePage(1)} title="下一页"></div>

        {/* Canvas */}
        <div className="relative z-0 shadow-2xl overflow-auto max-h-full max-w-full flex items-center justify-center p-4">
            {isPdfLoading ? (
               <div className="flex flex-col items-center justify-center text-white/70">
                  <svg className="animate-spin h-10 w-10 mb-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>正在加载文档...</span>
               </div>
            ) : renderError ? (
               <div className="text-center p-8 bg-slate-800 rounded-xl border border-white/10">
                 <p className="mb-4 text-lg">无法直接预览此文档。</p>
                 <p className="text-slate-400 text-sm">文档可能已损坏或格式不兼容。</p>
               </div>
            ) : (
               <canvas ref={canvasRef} className="block bg-white shadow-2xl rounded-sm max-w-full max-h-full" />
            )}
        </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xl border border-white/10 text-white px-4 py-2 rounded-2xl shadow-2xl">
            {/* Page Nav */}
            <div className="flex items-center gap-1 border-r border-white/20 pr-3">
              <button 
                onClick={() => changePage(-1)} 
                disabled={pageNum <= 1}
                className="p-2 hover:bg-white/20 rounded-lg disabled:opacity-30 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                </svg>
              </button>
              <span className="text-sm font-medium w-16 text-center tabular-nums">
                {pageNum} / {numPages}
              </span>
              <button 
                onClick={() => changePage(1)} 
                disabled={pageNum >= numPages}
                className="p-2 hover:bg-white/20 rounded-lg disabled:opacity-30 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            {/* Zoom */}
            <div className="flex items-center gap-1 pl-1">
              <button onClick={() => changeScale(-0.1)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                </svg>
              </button>
              <button onClick={() => fitToScreen()} className="px-2 py-1 hover:bg-white/20 rounded text-xs font-mono opacity-80" title="自适应屏幕">
                {Math.round(scale * 100)}%
              </button>
              <button onClick={() => changeScale(0.1)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};
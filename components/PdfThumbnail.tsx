import React, { useEffect, useRef, useState } from 'react';

interface PdfThumbnailProps {
  fileBlob: Blob;
  className?: string;
}

export const PdfThumbnail: React.FC<PdfThumbnailProps> = ({ fileBlob, className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(fileBlob);
    let cancelled = false;

    const render = async () => {
      try {
        // @ts-ignore
        if (!window.pdfjsLib) return;
        
        // @ts-ignore
        const loadingTask = window.pdfjsLib.getDocument(url);
        const doc = await loadingTask.promise;
        const page = await doc.getPage(1);
        
        if (cancelled || !canvasRef.current) return;
        
        // Render at a higher scale for crispness
        const scale = 2.0;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({
                canvasContext: ctx,
                viewport: viewport
            }).promise;
            
            setLoaded(true);
        }
      } catch (e) {
        console.error("Thumbnail gen error", e);
      }
    };

    render();

    return () => {
        cancelled = true;
        URL.revokeObjectURL(url);
    };
  }, [fileBlob]);

  return (
    <div className={`relative overflow-hidden bg-slate-200 ${className}`}>
        {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                <svg className="w-8 h-8 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            </div>
        )}
        <canvas 
            ref={canvasRef} 
            className={`w-full h-full ${loaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-700`} 
            style={{ objectFit: 'inherit', objectPosition: 'inherit' }}
        />
    </div>
  );
};
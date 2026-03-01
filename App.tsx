
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { FileItem } from './components/FileItem';
import { PreviewModal } from './components/PreviewModal';
import { ProcessingFile, AppSettings } from './types';
import { GeminiService } from './services/geminiService';
import JSZip from 'jszip';

const MODELS_SEQUENCE = [
  'gemini-3-flash-preview',
  'gemini-flash-lite-latest',
  'gemini-3-pro-preview'
];

const App: React.FC = () => {
  const [files, setFiles] = useState<ProcessingFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState<ProcessingFile | null>(null);
  const [activeModelIndex, setActiveModelIndex] = useState(0);
  const [settings, setSettings] = useState<AppSettings>({
    delayBetweenFiles: 5000, 
    modelName: MODELS_SEQUENCE[0]
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const geminiService = useRef(new GeminiService());

  const handleFilesSelected = async (newFiles: File[]) => {
    const processedFiles: ProcessingFile[] = await Promise.all(
      newFiles.map(async (file) => {
        const text = await file.text();
        return {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          originalContent: text,
          status: 'pending',
          progress: 0
        };
      })
    );
    setFiles(prev => [...prev, ...processedFiles]);
  };

  const downloadFile = (file: ProcessingFile) => {
    if (!file.editedContent) return;
    const blob = new Blob([file.editedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `optimized_${file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAll = async () => {
    const completedFiles = files.filter(f => f.status === 'completed');
    if (completedFiles.length === 0) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      completedFiles.forEach(file => {
        if (file.editedContent) {
          zip.file(`optimized_${file.name}`, file.editedContent);
        }
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kich_ban_toi_uu_${new Date().getTime()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Lỗi khi tạo file zip:", error);
      alert("Đã xảy ra lỗi khi nén tệp. Vui lòng thử lại.");
    } finally {
      setIsZipping(false);
    }
  };

  const processBatch = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    abortControllerRef.current = new AbortController();

    const pendingFiles = files.filter(f => f.status === 'pending');
    let currentModelIdx = activeModelIndex;
    
    for (let i = 0; i < pendingFiles.length; i++) {
      const file = pendingFiles[i];
      let success = false;
      let retryCount = 0;

      // Update UI to processing
      setFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'processing' } : f));

      while (!success && currentModelIdx < MODELS_SEQUENCE.length) {
        const currentModel = MODELS_SEQUENCE[currentModelIdx];
        try {
          const result = await geminiService.current.optimizeScript(file.originalContent, currentModel);
          
          setFiles(prev => prev.map(f => f.id === file.id ? { 
            ...f, 
            status: 'completed', 
            editedContent: result,
            progress: 100 
          } : f));
          success = true;

          // Only delay if it's not the last file
          if (i < pendingFiles.length - 1) {
            await new Promise(resolve => setTimeout(resolve, settings.delayBetweenFiles));
          }
        } catch (error: any) {
          const errorMsg = error.message || "";
          // Check for rate limit error (429 or "Resource exhausted")
          if (errorMsg.includes("429") || errorMsg.toLowerCase().includes("exhausted") || errorMsg.toLowerCase().includes("limit")) {
            console.warn(`Model ${currentModel} reached limit. Switching to fallback...`);
            currentModelIdx++;
            if (currentModelIdx < MODELS_SEQUENCE.length) {
              setActiveModelIndex(currentModelIdx);
              // Retry immediately with the new model
              continue;
            }
          }
          
          // If all models failed or it's a different error
          setFiles(prev => prev.map(f => f.id === file.id ? { 
            ...f, 
            status: 'error', 
            error: errorMsg 
          } : f));
          break; // Move to next file
        }
      }
    }

    setIsProcessing(false);
  };

  const clearAll = () => {
    if (isProcessing) return;
    setFiles([]);
    setActiveModelIndex(0); // Reset model to primary
  };

  const completedCount = files.filter(f => f.status === 'completed').length;
  const pendingCount = files.filter(f => f.status === 'pending').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <i className="fa-solid fa-microphone-lines text-white text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Audio Script Editor Pro</h1>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Professional Editorial Assistant</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             <div className="flex flex-col items-end">
               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Active AI Model</span>
               <div className="flex items-center">
                 {isProcessing && <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>}
                 <span className={`text-sm font-bold ${activeModelIndex > 0 ? 'text-orange-600' : 'text-blue-600'}`}>
                   {MODELS_SEQUENCE[activeModelIndex]}
                 </span>
               </div>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <i className="fa-solid fa-cloud-arrow-up mr-2 text-blue-500"></i>
                Tải lên kịch bản
              </h2>
              <FileUpload onFilesSelected={handleFilesSelected} />
              
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Trễ giữa các tệp (ms)</span>
                  <input 
                    type="number" 
                    value={settings.delayBetweenFiles}
                    onChange={(e) => setSettings({...settings, delayBetweenFiles: parseInt(e.target.value) || 0})}
                    className="w-20 px-2 py-1 border rounded text-right font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                
                <button
                  disabled={pendingCount === 0 || isProcessing}
                  onClick={processBatch}
                  className={`w-full py-3 px-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all ${
                    pendingCount === 0 || isProcessing
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 active:scale-[0.98]'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <i className="fa-solid fa-circle-notch animate-spin"></i>
                      <span>Đang xử lý...</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-wand-magic-sparkles"></i>
                      <span>Bắt đầu tối ưu ({pendingCount})</span>
                    </>
                  )}
                </button>
                
                {files.length > 0 && (
                  <button
                    onClick={clearAll}
                    disabled={isProcessing}
                    className="w-full py-2 px-4 rounded-xl text-sm font-semibold text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                  >
                    Xóa tất cả danh sách
                  </button>
                )}
              </div>
            </section>

            <section className="bg-blue-600 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-3 flex items-center">
                  <i className="fa-solid fa-shield-halved mr-2"></i>
                  Hệ thống Fallback
                </h3>
                <p className="text-sm text-blue-100 mb-3 italic">
                  Tự động chuyển model khi đạt giới hạn băng thông (Rate Limit).
                </p>
                <div className="space-y-2">
                  {MODELS_SEQUENCE.map((m, idx) => (
                    <div key={m} className={`flex items-center text-xs p-2 rounded bg-blue-700/50 border ${idx === activeModelIndex ? 'border-white bg-blue-500/50' : 'border-transparent opacity-60'}`}>
                      <span className="w-4 h-4 rounded-full bg-blue-400 flex items-center justify-center mr-2 text-[10px]">{idx + 1}</span>
                      <span className="truncate">{m}</span>
                      {idx === activeModelIndex && <i className="fa-solid fa-check ml-auto"></i>}
                    </div>
                  ))}
                </div>
              </div>
              <i className="fa-solid fa-bolt-lightning absolute -bottom-6 -right-6 text-8xl text-blue-500 opacity-20 transform rotate-12"></i>
            </section>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 min-h-[400px] flex flex-col">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800 flex items-center">
                  <i className="fa-solid fa-list-check mr-2 text-blue-500"></i>
                  Danh sách tệp ({files.length})
                </h2>
                
                {completedCount > 0 && (
                  <button 
                    onClick={downloadAll}
                    disabled={isZipping}
                    className={`text-sm font-bold flex items-center ${isZipping ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:underline'}`}
                  >
                    {isZipping ? (
                      <>
                        <i className="fa-solid fa-circle-notch animate-spin mr-1"></i>
                        Đang nén...
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-file-zipper mr-1"></i>
                        Tải về tất cả (ZIP)
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex-1 p-6">
                {files.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 py-12">
                    <i className="fa-solid fa-folder-open text-6xl mb-4 opacity-20"></i>
                    <p className="font-medium">Chưa có tệp nào được tải lên</p>
                    <p className="text-sm">Hãy tải lên các kịch bản truyện (.txt)</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {files.map(file => (
                      <FileItem 
                        key={file.id} 
                        file={file} 
                        onDownload={downloadFile}
                        onView={(f) => setSelectedPreview(f)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="py-6 border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>© 2024 Audio Script Editor Pro - Tự động hóa biên tập kịch bản.</p>
        </div>
      </footer>

      <PreviewModal 
        file={selectedPreview} 
        onClose={() => setSelectedPreview(null)} 
      />
    </div>
  );
};

export default App;


import React from 'react';
import { ProcessingFile } from '../types';

interface PreviewModalProps {
  file: ProcessingFile | null;
  onClose: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ file, onClose }) => {
  if (!file) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center">
            <i className="fa-solid fa-file-pen mr-2 text-blue-500"></i>
            {file.name}
          </h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <i className="fa-solid fa-xmark text-xl text-gray-500"></i>
          </button>
        </div>
        
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-px bg-gray-200">
          {/* Original Content */}
          <div className="flex flex-col bg-white overflow-hidden">
            <div className="p-3 bg-gray-50 border-b flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Nội dung gốc</span>
            </div>
            <div className="p-6 overflow-y-auto text-gray-700 leading-relaxed whitespace-pre-wrap serif-font h-full">
              {file.originalContent}
            </div>
          </div>
          
          {/* Edited Content */}
          <div className="flex flex-col bg-white overflow-hidden border-l border-gray-200">
            <div className="p-3 bg-blue-50 border-b flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Bản tối ưu kịch bản</span>
              <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Đã xử lý bởi AI</span>
            </div>
            <div className="p-6 overflow-y-auto text-gray-900 leading-relaxed whitespace-pre-wrap serif-font h-full">
              {file.editedContent}
            </div>
          </div>
        </div>

        <div className="p-4 border-t bg-gray-50 flex justify-end space-x-3">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

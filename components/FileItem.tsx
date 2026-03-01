
import React from 'react';
import { ProcessingFile } from '../types';

interface FileItemProps {
  file: ProcessingFile;
  onDownload: (file: ProcessingFile) => void;
  onView: (file: ProcessingFile) => void;
}

export const FileItem: React.FC<FileItemProps> = ({ file, onDownload, onView }) => {
  const getStatusBadge = () => {
    switch (file.status) {
      case 'processing':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 animate-pulse">Đang xử lý...</span>;
      case 'completed':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">Hoàn thành</span>;
      case 'error':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">Lỗi</span>;
      default:
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">Chờ xử lý</span>;
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center space-x-4 overflow-hidden">
        <div className="flex-shrink-0">
          <i className={`fa-solid fa-file-lines text-2xl ${file.status === 'completed' ? 'text-green-500' : 'text-gray-400'}`}></i>
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-sm font-medium text-gray-900 truncate" title={file.name}>{file.name}</span>
          <div className="flex items-center mt-1">
            {getStatusBadge()}
          </div>
        </div>
      </div>
      
      <div className="flex space-x-2">
        {file.status === 'completed' && (
          <>
            <button 
              onClick={() => onView(file)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Xem bản sửa"
            >
              <i className="fa-solid fa-eye"></i>
            </button>
            <button 
              onClick={() => onDownload(file)}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Tải xuống"
            >
              <i className="fa-solid fa-download"></i>
            </button>
          </>
        )}
        {file.status === 'error' && (
          <div className="text-xs text-red-500 max-w-[150px] truncate" title={file.error}>
            {file.error}
          </div>
        )}
      </div>
    </div>
  );
};

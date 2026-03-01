
import React, { useCallback } from 'react';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Added explicit type for file to avoid 'unknown' type error in TypeScript
      const filesArray = Array.from(e.target.files).filter((file: File) => file.name.endsWith('.txt'));
      if (filesArray.length > 0) {
        onFilesSelected(filesArray);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-blue-300 rounded-xl cursor-pointer bg-blue-50 hover:bg-blue-100 transition-all group">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <i className="fa-solid fa-file-arrow-up text-4xl text-blue-500 mb-3 group-hover:scale-110 transition-transform"></i>
          <p className="mb-2 text-sm text-gray-700 font-semibold">Nhấn để tải lên hoặc kéo thả tệp</p>
          <p className="text-xs text-gray-500">Chấp nhận tệp .txt (Khoảng 500 chữ mỗi tệp)</p>
        </div>
        <input 
          type="file" 
          multiple 
          accept=".txt" 
          className="hidden" 
          onChange={handleFileChange} 
        />
      </label>
    </div>
  );
};

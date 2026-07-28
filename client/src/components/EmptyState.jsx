import React from 'react';
import { FolderOpen } from 'lucide-react';

export const EmptyState = ({ 
  title = "No data found", 
  description = "There are no records matching your criteria or setup.", 
  icon: Icon = FolderOpen 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 border-dashed rounded-xl shadow-sm">
      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-slate-50 text-slate-400 mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      <p className="mt-1.5 text-xs text-slate-500 max-w-sm">{description}</p>
    </div>
  );
};

export default EmptyState;

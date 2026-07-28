import React from 'react';

export const LoadingSkeleton = ({ type = 'table', rows = 5, cols = 5 }) => {
  if (type === 'table') {
    return (
      <div className="w-full overflow-hidden border border-slate-200 rounded-lg bg-white">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-slate-50 border-b border-slate-200">
          {Array.from({ length: cols }).map((_, i) => (
            <div 
              key={i} 
              className="h-4 bg-slate-200 rounded shimmer-bg"
              style={{ gridColumn: `span ${Math.floor(12 / cols)}` }}
            />
          ))}
        </div>
        {/* Table Rows */}
        <div className="divide-y divide-slate-100">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="grid grid-cols-12 gap-4 px-6 py-4 items-center">
              {Array.from({ length: cols }).map((_, c) => (
                <div 
                  key={c} 
                  className="h-3.5 bg-slate-100 rounded shimmer-bg"
                  style={{ gridColumn: `span ${Math.floor(12 / cols)}` }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'cards') {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="w-8 h-8 rounded bg-slate-100 shimmer-bg mb-4" />
            <div className="h-4 bg-slate-100 rounded shimmer-bg w-1/2 mb-2" />
            <div className="h-6 bg-slate-100 rounded shimmer-bg w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3 bg-white border border-slate-200 rounded-lg p-6">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-4 items-center py-3 border-b border-slate-50 last:border-0">
            <div className="w-10 h-10 rounded bg-slate-100 shimmer-bg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-100 rounded shimmer-bg w-1/3" />
              <div className="h-3 bg-slate-50 rounded shimmer-bg w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
};

export default LoadingSkeleton;

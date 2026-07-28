import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-xl shadow-sm max-w-md mx-auto my-12 space-y-6">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-rose-50 text-rose-500 border border-rose-100">
        <ShieldAlert className="w-10 h-10" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-slate-800">404 - Page Not Found</h2>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          The dashboard module or configuration you requested does not exist or has been relocated by system security.
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-govblue-600 hover:bg-govblue-700 rounded-lg transition shadow-md shadow-govblue-100"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;

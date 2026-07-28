import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';

export const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  const routeNames = {
    '': 'Dashboard',
    'assignment': 'Role Assignment',
    'pending': 'Pending Approvals',
    'approved': 'Approved Roles',
    'audit-logs': 'Audit Logs',
    'settings': 'Settings'
  };

  return (
    <nav className="flex items-center gap-1.5 py-3 px-4 mb-6 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-500 shadow-sm overflow-x-auto whitespace-nowrap">
      <Link 
        to="/" 
        className="flex items-center gap-1 text-slate-400 hover:text-govblue-600 transition"
      >
        <Home className="w-3.5 h-3.5" />
        <span>GEMS</span>
      </Link>

      <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
      
      {pathnames.length === 0 ? (
        <span className="text-slate-700 font-semibold">Dashboard</span>
      ) : (
        <Link 
          to="/" 
          className="text-slate-400 hover:text-govblue-600 transition"
        >
          Dashboard
        </Link>
      )}

      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const displayName = routeNames[value] || value;

        return (
          <React.Fragment key={to}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            {isLast ? (
              <span className="text-slate-700 font-semibold">{displayName}</span>
            ) : (
              <Link 
                to={to} 
                className="text-slate-400 hover:text-govblue-600 transition"
              >
                {displayName}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;

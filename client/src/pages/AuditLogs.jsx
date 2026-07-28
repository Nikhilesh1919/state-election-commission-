import React, { useEffect, useState } from 'react';
import { Activity, Search, ShieldCheck, Cpu, Terminal, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

export const AuditLogs = () => {
  const { showToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.getAuditLogs();
      setLogs(res.data || []);
      setFilteredLogs(res.data || []);
    } catch (err) {
      showToast('Failed to load system audit logs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Handle Search Filtering
  useEffect(() => {
    if (!searchQuery) {
      setFilteredLogs(logs);
      setPage(1);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = logs.filter(log => 
      (log.action && log.action.toLowerCase().includes(query)) ||
      (log.details && log.details.toLowerCase().includes(query)) ||
      (log.ip_address && log.ip_address.includes(query))
    );
    setFilteredLogs(filtered);
    setPage(1);
  }, [searchQuery, logs]);

  // Paginated Slicing
  const offset = (page - 1) * limit;
  const paginatedLogs = filteredLogs.slice(offset, offset + limit);
  const totalPages = Math.ceil(filteredLogs.length / limit) || 1;

  if (loading) {
    return <LoadingSkeleton type="list" rows={8} />;
  }

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Activity className="w-5 h-5 text-govblue-600 animate-pulse" />
            Security & System Audit Logs
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Chronological record of role allocations, approvals, and revoking operations.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Quick Search */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search audit details, action..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-govblue-500 transition"
            />
          </div>
          <span className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-full whitespace-nowrap">
            {filteredLogs.length} Actions
          </span>
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <EmptyState 
          title="No activity logs found" 
          description={searchQuery ? "No records match your search criteria." : "No operations have been audited yet."}
          icon={Terminal}
        />
      ) : (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4 divide-y divide-slate-100">
            {paginatedLogs.map((log, idx) => {
              let badgeColor = 'bg-slate-50 text-slate-600 border-slate-200';
              if (log.action.includes('APPROVED')) badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-100';
              if (log.action.includes('REJECTED')) badgeColor = 'bg-rose-50 text-rose-700 border-rose-100';
              if (log.action.includes('SUBMITTED')) badgeColor = 'bg-blue-50 text-blue-700 border-blue-100';
              if (log.action.includes('REVOKED')) badgeColor = 'bg-amber-50 text-amber-700 border-amber-100';

              return (
                <div key={log.id} className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4 ${idx === 0 ? 'pt-0' : ''}`}>
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold border whitespace-nowrap uppercase tracking-wide mt-0.5 ${badgeColor}`}>
                      {log.action.replace('ROLE_ASSIGNMENT_', '')}
                    </span>
                    <div>
                      <p className="text-xs text-slate-700 font-medium">{log.details}</p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        IP Location: <b>{log.ip_address}</b>
                      </p>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono sm:text-right flex-shrink-0">
                    {new Date(log.created_at).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-slate-500">
              Showing Page <b>{page}</b> of <b>{totalPages}</b> (Total {filteredLogs.length} audits)
            </span>

            <div className="flex gap-1">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setPage(idx + 1)}
                  className={`px-3 py-1 text-xs border rounded-lg transition ${
                    page === idx + 1
                      ? 'bg-govblue-600 text-white border-govblue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}

              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AuditLogs;

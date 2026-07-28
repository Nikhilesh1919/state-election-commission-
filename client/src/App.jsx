import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Dashboard from './pages/Dashboard';
import RoleAssignment from './pages/RoleAssignment';
import PendingApproval from './pages/PendingApproval';
import ApprovedRoles from './pages/ApprovedRoles';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';
import Employees from './pages/Employees';
import Elections from './pages/Elections';
import DutyDeployments from './pages/DutyDeployments';
import Reports from './pages/Reports';
import Directory from './pages/Directory';
import NotFound from './pages/NotFound';

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', backgroundColor: '#f1f5f9' }}>
      {/* Top Navbar */}
      <Navbar toggleSidebar={() => setSidebarOpen(prev => !prev)} />

      {/* Body row: sidebar + main */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar — stays in the flex row, always visible on desktop */}
        <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

        {/* Page content */}
        <main style={{
          flex: 1,
          overflowY: 'auto',
          padding: '28px 32px',
          backgroundColor: '#f1f5f9',
        }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/assignment" element={<RoleAssignment />} />
              <Route path="/elections" element={<Elections />} />
              <Route path="/deployments" element={<DutyDeployments />} />
              <Route path="/pending" element={<PendingApproval />} />
              <Route path="/approved" element={<ApprovedRoles />} />
              <Route path="/audit-logs" element={<AuditLogs />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/directory" element={<Directory />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Router>
        <AppContent />
      </Router>
    </ToastProvider>
  );
}

import Navbar from './components/Navbar';
import CustomerPortal from './components/CustomerPortal';
import CaptainDashboard from './components/CaptainDashboard';
import AdminDashboard from './components/AdminDashboard';
import { useApp } from './context/AppContext';

export default function App() {
  const { activeRole, toast } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Live Toast Notification Banner */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-2xl border border-sky-500/40 max-w-sm">
          ⚡ {toast.message}
        </div>
      )}

      <main className="flex-1">
        {activeRole === 'customer' && <CustomerPortal />}
        {activeRole === 'captain' && <CaptainDashboard />}
        {activeRole === 'admin' && <AdminDashboard />}
      </main>

      {/* Clean Prototype Footer (Desktop) */}
      <footer className="hidden md:block bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        Interactive Prototype built for <strong>Gaanyogi Tours & Travels</strong> • Ready for
        Firebase Firestore, Node.js REST API & Live Notification Integration
      </footer>
    </div>
  );
}
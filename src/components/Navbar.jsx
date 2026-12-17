import { Compass, Car, ShieldCheck, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { activeRole, setActiveRole, notifications, activeCaptainId, resetDemoData } = useApp();

  // Count unread notifications per role
  const customerUnread = notifications.filter(
    (n) => n.recipientRole === 'customer' && !n.read
  ).length;
  const captainUnread = notifications.filter(
    (n) => n.recipientRole === 'captain' && n.captainId === activeCaptainId && !n.read
  ).length;

  const navItems = [
    { id: 'customer', label: 'Customer', icon: Compass, badge: customerUnread },
    { id: 'captain', label: 'Ride Captain', icon: Car, badge: captainUnread },
    { id: 'admin', label: 'Admin Panel', icon: ShieldCheck, badge: 0 },
  ];

  return (
    <>
      {/* TOP BAR (Desktop + Mobile Brand Header) */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center font-bold text-white shadow">
              G
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base leading-tight">
                Gaanyogi Tours & Travels
              </h1>
              <p className="text-[11px] text-sky-300 leading-tight">
                AI Tour Recommender & Ride Automation
              </p>
            </div>
          </div>

          {/* Desktop Role Switcher (hidden on small mobile screens) */}
          <nav className="hidden md:flex items-center gap-1.5 bg-slate-800/90 p-1 rounded-xl">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeRole === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveRole(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-sky-500 text-white shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Reset Demo Data Button */}
          <button
            onClick={resetDemoData}
            title="Reset demo data"
            className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg border border-slate-700 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION BAR (only visible on phones) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg px-2 py-1.5 flex justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRole === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveRole(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl text-xs font-medium transition ${
                isActive ? 'text-sky-600 bg-sky-50' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="absolute top-0.5 right-2 px-1.5 py-0.2 text-[10px] font-bold bg-rose-500 text-white rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
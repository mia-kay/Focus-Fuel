import { Clock, Compass, Heart, LayoutDashboard, Target } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'recommendations', label: 'Recommendations', icon: Compass },
  { id: 'history', label: 'History Log', icon: Clock },
  { id: 'goals', label: 'Study Goals', icon: Target },
];

export default function Sidebar({ activeSection, onSelectSection }) {
  return (
    <aside className="w-full md:w-64 bg-white p-6 shadow-xl border-r border-focus-100 flex flex-col justify-between">
      <div>
        <div className="mb-8 flex flex-col items-center">
          <img
            src="/images/logo.png"
            alt="FocusFuel Logo"
            className="w-48 h-auto drop-shadow-sm hover:scale-105 transition-all duration-300"
          />
        </div>

        <nav className="space-y-2" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className={
                  isActive
                    ? 'w-full flex items-center gap-3 p-3 bg-focus-100 text-focus-800 font-semibold rounded-xl cursor-pointer shadow-sm border-l-4 border-focus-600 transition-all duration-200 text-left'
                    : 'w-full flex items-center gap-3 p-3 text-focus-600 hover:bg-focus-100/50 hover:text-focus-700 rounded-xl cursor-pointer transition-all duration-200 text-left'
                }
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-focus-600' : ''}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 p-4 bg-focus-50 rounded-2xl border border-focus-100 text-center">
        <Heart className="w-5 h-5 text-fuel-500 mx-auto mb-2 animate-pulse" />
        <p className="text-xs text-focus-700 font-medium">
          Sustainable productivity is about balance, not burnout. Take care of yourself today!
        </p>
      </div>
    </aside>
  );
}

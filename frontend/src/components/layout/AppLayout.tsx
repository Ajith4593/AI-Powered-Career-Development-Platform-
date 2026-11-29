import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, Search, Sparkles } from 'lucide-react';
import { AppSidebar } from './AppSidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  pageTitle?: string;
  currentPath?: string;
  user?: { name: string; email: string; initials: string };
  onLogout?: () => void;
}

const QUICK_ROUTES = [
  { label: 'Dashboard Overview', path: '/dashboard' },
  { label: 'Career Discovery', path: '/careers' },
  { label: 'Skill Gap Analysis', path: '/skill-gap' },
  { label: '30/60/90-Day Roadmap', path: '/roadmap' },
  { label: 'CareerCompass AI Mentor', path: '/chat' },
  { label: 'Progress & Analytics', path: '/progress' },
  { label: 'Update Profile & Skills', path: '/onboarding' },
];

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  pageTitle = 'Dashboard',
  currentPath = '/dashboard',
  user = { name: 'Student', email: '', initials: 'ST' },
  onLogout,
}) => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const matches = QUICK_ROUTES.filter((r) =>
    r.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-cream flex">
      <AppSidebar
        currentPath={currentPath}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        user={user}
        onLogout={onLogout}
      />

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-brand-border">
          <div className="flex items-center justify-between px-4 sm:px-6 h-16 gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-2 rounded-lg text-navy/70 hover:bg-cream transition-colors"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-lg font-bold text-navy truncate">{pageTitle}</h1>
            </div>

            {/* Quick Jump Search */}
            <div className="relative hidden md:block w-72">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cream/80 border border-brand-border focus-within:border-orange transition-colors">
                <Search size={15} className="text-text-secondary" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Jump to page or tool..."
                  className="bg-transparent text-xs text-navy placeholder-text-secondary focus:outline-none w-full"
                />
              </div>

              {searchFocused && matches.length > 0 && (
                <div className="absolute right-0 mt-2 w-full bg-white rounded-2xl shadow-card border border-brand-border py-1.5 z-50">
                  {matches.map((m) => (
                    <button
                      key={m.path}
                      type="button"
                      onMouseDown={() => {
                        navigate(m.path);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-navy hover:bg-cream flex items-center justify-between"
                    >
                      <span>{m.label}</span>
                      <span className="text-[10px] text-orange font-semibold">Go</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: AI Mentor shortcut + profile pill */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/chat')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 text-orange border border-orange-200 text-xs font-semibold hover:bg-orange hover:text-white transition-colors"
              >
                <Sparkles size={13} />
                Ask AI Mentor
              </button>

              <button
                onClick={() => navigate('/onboarding')}
                title="Update Profile"
                className="flex items-center gap-2 pl-1 hover:opacity-85 transition-opacity"
              >
                <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white text-xs font-bold border-2 border-orange">
                  {user.initials}
                </div>
                <span className="hidden sm:block text-sm font-semibold text-navy">
                  {user.name.split(' ')[0]}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Smooth Page Content */}
        <motion.main
          key={currentPath}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="flex-1 p-4 sm:p-6 lg:p-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};

export default AppLayout;

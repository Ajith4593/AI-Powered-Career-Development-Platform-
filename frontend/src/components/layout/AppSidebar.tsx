import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Compass,
  Target,
  Map,
  MessageSquare,
  TrendingUp,
  User,
  LogOut,
  X,
} from 'lucide-react';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, href: '/dashboard' },
  { label: 'Career Discovery', icon: <Compass size={20} />, href: '/careers' },
  { label: 'Skill Gap Analysis', icon: <Target size={20} />, href: '/skill-gap' },
  { label: 'My Roadmap', icon: <Map size={20} />, href: '/roadmap' },
  { label: 'AI Mentor', icon: <MessageSquare size={20} />, href: '/chat' },
  { label: 'Progress', icon: <TrendingUp size={20} />, href: '/progress' },
  { label: 'Profile', icon: <User size={20} />, href: '/onboarding' },
];

interface AppSidebarProps {
  currentPath?: string;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  user?: { name: string; email: string; initials: string };
  onLogout?: () => void;
}

const SidebarContent: React.FC<
  AppSidebarProps & { onNavigate?: (href: string) => void }
> = ({
  currentPath = '/dashboard',
  user = { name: 'Alex Johnson', email: 'alex@example.com', initials: 'AJ' },
  onLogout,
  onNavigate,
}) => (
  <div className="flex flex-col h-full">
    {/* Logo */}
    <div className="flex items-center gap-2 px-5 py-5 border-b border-white/10">
      <span className="text-2xl">🧭</span>
      <span className="font-bold text-white text-lg">
        CareerCompass <span className="text-orange-400">AI</span>
      </span>
    </div>

    {/* Nav items */}
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map((item) => {
        const isActive = currentPath === item.href;
        return (
          <motion.button
            key={item.href}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate?.(item.href)}
            className={[
              'relative w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150',
              isActive
                ? 'text-white'
                : 'text-white/70 hover:text-white hover:bg-white/10',
            ].join(' ')}
          >
            {isActive && (
              <motion.span
                layoutId="activeSidebarPill"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-orange-500 shadow-md shadow-orange-900/20 -z-0"
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              {item.icon}
              {item.label}
            </span>
          </motion.button>
        );
      })}
    </nav>

    {/* User section */}
    <div className="px-3 pb-4 border-t border-white/10 pt-4 space-y-3">
      <div className="flex items-center gap-3 px-2">
        <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          {user.initials}
        </div>
        <div className="min-w-0">
          <p className="text-white text-sm font-medium truncate">{user.name}</p>
          <p className="text-white/50 text-xs truncate">{user.email}</p>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 text-sm transition-colors"
      >
        <LogOut size={16} />
        Logout
      </button>
    </div>
  </div>
);

export const AppSidebar: React.FC<AppSidebarProps> = (props) => {
  const { mobileOpen, onMobileClose } = props;
  const navigate = useNavigate();

  const handleNavigate = (href: string) => {
    navigate(href);
    onMobileClose?.();
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-navy fixed left-0 top-0 h-screen z-40">
        <SidebarContent {...props} onNavigate={handleNavigate} />
      </aside>

      {/* Mobile drawer overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="lg:hidden fixed inset-0 bg-black/50 z-40"
            />
            {/* Drawer */}
            <motion.aside
              key="sidebar-drawer"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="lg:hidden fixed left-0 top-0 h-screen w-64 bg-navy z-50"
            >
              <button
                onClick={onMobileClose}
                className="absolute top-4 right-4 text-white/60 hover:text-white p-1"
              >
                <X size={20} />
              </button>
              <SidebarContent {...props} onNavigate={handleNavigate} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default AppSidebar;

import React, { useState } from 'react';
import { Menu, Bell, ChevronDown } from 'lucide-react';
import { AppSidebar } from './AppSidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  pageTitle?: string;
  currentPath?: string;
  user?: { name: string; email: string; initials: string };
  onLogout?: () => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  pageTitle = 'Dashboard',
  currentPath = '/dashboard',
  user = { name: 'Alex Johnson', email: 'alex@example.com', initials: 'AJ' },
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar */}
      <AppSidebar
        currentPath={currentPath}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        user={user}
        onLogout={onLogout}
      />

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 h-16">
            {/* Left: hamburger + title */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg text-navy/70 hover:bg-gray-100 transition-colors"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-lg font-semibold text-navy">{pageTitle}</h1>
            </div>

            {/* Right: notifications + user menu */}
            <div className="flex items-center gap-2">
              <button className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors">
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full" />
              </button>

              <div className="flex items-center gap-2 pl-2">
                <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold">
                  {user.initials}
                </div>
                <span className="hidden sm:block text-sm font-medium text-navy">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown size={16} className="text-gray-400" />
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;

import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlaneTakeoff, 
  Compass, 
  Calendar, 
  Wallet, 
  Heart, 
  Settings,
  LogOut,
  Share2,
  Globe
} from 'lucide-react';
import { Button } from '../ui/Button';

export default function AppLayout({ children, title = 'Dashboard', subtitle }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      
      {/* Desktop Sidebar (Themed Deep Teal with Smooth Hover) */}
      <aside 
        className={`hidden lg:flex flex-col fixed top-0 left-0 h-screen bg-gradient-to-b from-[#0F4C5C] via-[#0E4554] to-[#0A333E] border-r border-white/10 z-50 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-2xl overflow-hidden ${
          isSidebarExpanded ? 'w-64' : 'w-20'
        }`}
        onMouseEnter={() => setIsSidebarExpanded(true)}
        onMouseLeave={() => setIsSidebarExpanded(false)}
      >
        {/* Logo Section */}
        <div 
          className="flex items-center h-20 px-4 cursor-pointer flex-shrink-0"
          onClick={() => navigate('/dashboard')}
        >
          <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0 shadow-soft">
            <PlaneTakeoff className="w-5 h-5 text-white" />
          </div>
          <div className={`ml-3.5 flex flex-col transition-all duration-300 ease-out ${
            isSidebarExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3 pointer-events-none'
          }`}>
            <span className="text-lg font-black tracking-tight text-white whitespace-nowrap">
              GlobeTrotter
            </span>
            <span className="text-[9px] font-bold text-[#F4C95D] tracking-widest uppercase whitespace-nowrap">
              Travel Planner
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-3 py-2 overflow-y-auto overflow-x-hidden">
          <NavItem 
            icon={<LayoutDashboard />} 
            label="Dashboard" 
            active={currentPath === '/dashboard'} 
            isExpanded={isSidebarExpanded} 
            onClick={() => navigate('/dashboard')}
          />
          <NavItem 
            icon={<PlaneTakeoff />} 
            label="My Trips" 
            active={currentPath.startsWith('/trips')} 
            isExpanded={isSidebarExpanded} 
            onClick={() => navigate('/trips')}
          />
          <NavItem 
            icon={<Share2 />} 
            label="Your Itineraries" 
            active={currentPath.startsWith('/shared-itineraries')} 
            isExpanded={isSidebarExpanded} 
            onClick={() => navigate('/shared-itineraries')}
          />
          <NavItem 
            icon={<Globe />} 
            label="Public Itineraries" 
            active={currentPath.startsWith('/public-itineraries')} 
            isExpanded={isSidebarExpanded} 
            onClick={() => navigate('/public-itineraries')}
          />
          <NavItem 
            icon={<Wallet />} 
            label="Budget" 
            active={currentPath === '/budget'} 
            isExpanded={isSidebarExpanded} 
            onClick={() => navigate('/budget')}
          />
        </nav>

        {/* Settings / Footer */}
        <div className="p-3 border-t border-white/10 flex-shrink-0">
          <NavItem 
            icon={<Settings />} 
            label="Settings" 
            isExpanded={isSidebarExpanded} 
            active={currentPath === '/settings'} 
            onClick={() => navigate('/settings')} 
          />
        </div>
      </aside>

      {/* Main Content (Full Width) */}
      <main className="lg:pl-20 flex-1 flex flex-col h-screen overflow-y-auto transition-all duration-300 w-full">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 lg:px-8 lg:py-3.5 bg-surface/80 backdrop-blur-md border-b border-border sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 lg:hidden cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <PlaneTakeoff className="w-4 h-4 text-white" />
              </div>
            </div>
            
            <div className="flex flex-col justify-center">
               <h1 className="text-base sm:text-lg lg:text-xl font-bold text-primary-text leading-tight">{title}</h1>
               {subtitle && (
                 <p className="text-xs text-secondary-text hidden sm:block mt-0.5">{subtitle}</p>
               )}
            </div>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <div className="flex items-center gap-3 bg-background px-4 py-2 rounded-full border border-border">
              {user?.profile_photo_url ? (
                <img src={user.profile_photo_url} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-primary font-bold">{user?.first_name?.charAt(0) || user?.email?.charAt(0) || 'U'}</span>
                </div>
              )}
              <span className="text-sm font-medium text-primary-text hidden md:block">
                {user?.email || 'user@example.com'}
              </span>
            </div>
            <Button variant="outline" onClick={handleLogout} title="Logout" className="rounded-full px-4 h-10 flex items-center gap-2">
              <span className="hidden sm:inline">Logout</span>
              <LogOut className="w-4 h-4 text-secondary-text" />
            </Button>
          </div>
        </header>

        {children}

      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0F4C5C]/95 text-white backdrop-blur-md border-t border-white/10 flex items-center justify-around p-3 z-50 pb-safe">
        <MobileNavItem icon={<LayoutDashboard />} active={currentPath === '/dashboard'} onClick={() => navigate('/dashboard')} />
        <MobileNavItem icon={<PlaneTakeoff />} active={currentPath.startsWith('/trips')} onClick={() => navigate('/trips')} />
        <MobileNavItem icon={<Globe />} active={currentPath.startsWith('/public-itineraries')} onClick={() => navigate('/public-itineraries')} />
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active, isExpanded, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`group flex items-center h-12 rounded-2xl cursor-pointer font-medium transition-all duration-200 overflow-hidden ${
        active 
          ? 'bg-white text-[#0F4C5C] font-bold shadow-lg shadow-black/10' 
          : 'text-white/70 hover:bg-white/10 hover:text-white'
      }`}
      title={!isExpanded ? label : undefined}
    >
      <div className="w-14 flex items-center justify-center flex-shrink-0">
        {React.cloneElement(icon, { 
          className: `w-5 h-5 transition-transform duration-200 ${!isExpanded ? 'group-hover:scale-110' : ''} ${active ? 'text-[#0F4C5C]' : 'text-white/75 group-hover:text-white'}` 
        })}
      </div>
      <span className={`text-sm tracking-tight whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3 pointer-events-none'
      }`}>
        {label}
      </span>
    </div>
  );
}

function MobileNavItem({ icon, active, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`p-3 rounded-2xl cursor-pointer transition-colors ${
        active ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'
      }`}
    >
      {React.cloneElement(icon, { className: 'w-6 h-6' })}
    </div>
  );
}

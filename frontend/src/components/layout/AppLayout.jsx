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
      
      {/* Backdrop for Expanded Sidebar */}
      {isSidebarExpanded && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300 lg:block hidden"
          onClick={() => setIsSidebarExpanded(false)}
        />
      )}

      {/* Desktop Sidebar (Collapsible & Overlay) */}
      <aside 
        className={`hidden lg:flex flex-col fixed top-0 left-0 h-screen bg-surface border-r border-border z-50 transition-all duration-300 ease-in-out shadow-xl ${
          isSidebarExpanded ? 'w-64' : 'w-20'
        }`}
        onMouseEnter={() => setIsSidebarExpanded(true)}
        onMouseLeave={() => setIsSidebarExpanded(false)}
      >
        <div className={`flex items-center gap-3 px-4 py-6 mb-4 cursor-pointer ${isSidebarExpanded ? 'justify-start' : 'justify-center'}`} onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <PlaneTakeoff className="w-5 h-5 text-white" />
          </div>
          {isSidebarExpanded && (
            <span className="text-xl font-bold text-primary-text whitespace-nowrap overflow-hidden transition-all duration-300">
              GlobeTrotter
            </span>
          )}
        </div>

        <nav className="flex-1 space-y-2 px-3">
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
          <NavItem icon={<Compass />} label="Discover" isExpanded={isSidebarExpanded} />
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
          <NavItem icon={<Wallet />} label="Budget" isExpanded={isSidebarExpanded} />
          <NavItem icon={<Heart />} label="Saved" isExpanded={isSidebarExpanded} />
        </nav>

        <div className="mt-auto p-3 border-t border-border">
          <NavItem icon={<Settings />} label="Settings" isExpanded={isSidebarExpanded} active={currentPath === '/settings'} onClick={() => navigate('/settings')} />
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
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-md border-t border-border flex items-center justify-around p-3 z-50 pb-safe">
        <MobileNavItem icon={<LayoutDashboard />} active={currentPath === '/dashboard'} onClick={() => navigate('/dashboard')} />
        <MobileNavItem icon={<PlaneTakeoff />} active={currentPath.startsWith('/trips')} onClick={() => navigate('/trips')} />
        <MobileNavItem icon={<Compass />} />
        <MobileNavItem icon={<Globe />} active={currentPath.startsWith('/public-itineraries')} onClick={() => navigate('/public-itineraries')} />
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active, isExpanded, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`group flex items-center rounded-2xl cursor-pointer font-medium transition-all duration-200 ${
        active 
          ? 'bg-primary/10 text-primary' 
          : 'text-secondary-text hover:bg-gray-50 hover:text-primary-text'
      } ${isExpanded ? 'px-4 py-3 gap-3' : 'px-0 py-3 justify-center'}`}
      title={!isExpanded ? label : undefined}
    >
      <div className={`transition-transform duration-200 ${!isExpanded && 'group-hover:scale-110'}`}>
        {React.cloneElement(icon, { className: 'w-6 h-6 flex-shrink-0' })}
      </div>
      {isExpanded && <span className="whitespace-nowrap">{label}</span>}
    </div>
  );
}

function MobileNavItem({ icon, active, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`p-3 rounded-2xl cursor-pointer transition-colors ${
        active ? 'bg-primary/10 text-primary' : 'text-secondary-text hover:bg-gray-50'
      }`}
    >
      {React.cloneElement(icon, { className: 'w-6 h-6' })}
    </div>
  );
}

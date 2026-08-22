import React from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { 
  LayoutDashboard, 
  PlaneTakeoff, 
  Compass, 
  Calendar, 
  Wallet, 
  Heart, 
  Settings,
  Search,
  Plus
} from 'lucide-react';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-surface border-r border-border min-h-screen p-4">
        <div className="flex items-center gap-2 px-2 py-4 mb-6">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <PlaneTakeoff className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold text-primary-text">GlobeTrotter</span>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem icon={<LayoutDashboard />} label="Dashboard" active />
          <NavItem icon={<PlaneTakeoff />} label="My Trips" />
          <NavItem icon={<Compass />} label="Discover" />
          <NavItem icon={<Calendar />} label="Calendar" />
          <NavItem icon={<Wallet />} label="Budget" />
          <NavItem icon={<Heart />} label="Saved" />
        </nav>

        <div className="mt-auto pt-4 border-t border-border">
          <NavItem icon={<Settings />} label="Settings" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* Header (Mobile) */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-surface border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <PlaneTakeoff className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-primary-text">GlobeTrotter</span>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8">
          
          {/* Header row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-primary-text">Welcome back</h1>
              <p className="text-secondary-text">Plan something unforgettable.</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative hidden md:block">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
                <input 
                  type="text" 
                  placeholder="Search destination..." 
                  className="pl-9 pr-4 py-2 rounded-full border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary w-64"
                />
              </div>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Plan New Trip
              </Button>
            </div>
          </div>

          {/* Hero Banner */}
          <Card className="relative overflow-hidden bg-primary p-8 md:p-12 text-white">
            <div className="absolute inset-0 bg-black/20" /> {/* Dark overlay placeholder */}
            <div className="relative z-10 max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Where are you going next?</h2>
              <p className="text-white/80 mb-6">Turn ideas into a complete trip.</p>
              <div className="flex gap-4">
                <Button variant="secondary">Explore Destinations</Button>
              </div>
            </div>
          </Card>

          {/* Top Regional Selections */}
          <section>
            <h3 className="text-xl font-bold text-primary-text mb-4">Top Regional Selections</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 lg:mx-0 lg:px-0">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex-none w-48 h-64 rounded-2xl bg-gray-200 overflow-hidden relative">
                   <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm p-4 text-center">
                    Destination {item} Image
                   </div>
                </div>
              ))}
            </div>
          </section>

          {/* Previous/Upcoming Trips */}
          <section>
            <h3 className="text-xl font-bold text-primary-text mb-4">Trips</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((item) => (
                <Card key={item} className="p-0 overflow-hidden flex flex-col">
                  <div className="h-48 bg-gray-200 relative">
                     <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                        Trip {item} Cover
                     </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h4 className="font-bold text-primary-text text-lg mb-1">Trip Name {item}</h4>
                    <p className="text-sm text-secondary-text mb-4">Date Range Placeholder</p>
                    <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
                      <span className="text-sm font-medium">Budget Placeholder</span>
                      <Button variant="outline" className="text-xs py-1 px-3 h-auto">View</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border flex items-center justify-around p-3 z-50">
        <MobileNavItem icon={<LayoutDashboard />} active />
        <MobileNavItem icon={<PlaneTakeoff />} />
        <MobileNavItem icon={<Compass />} />
        <MobileNavItem icon={<Calendar />} />
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active }) {
  return (
    <a 
      href="#" 
      className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
        active 
          ? 'bg-primary/10 text-primary font-medium' 
          : 'text-secondary-text hover:bg-gray-50 hover:text-primary-text'
      }`}
    >
      {React.cloneElement(icon, { className: 'w-5 h-5' })}
      <span>{label}</span>
    </a>
  );
}

function MobileNavItem({ icon, active }) {
  return (
    <a 
      href="#" 
      className={`p-2 rounded-xl ${
        active ? 'bg-primary/10 text-primary' : 'text-secondary-text'
      }`}
    >
      {React.cloneElement(icon, { className: 'w-6 h-6' })}
    </a>
  );
}

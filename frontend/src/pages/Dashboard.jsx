import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlaneTakeoff, 
  Compass, 
  Calendar, 
  Wallet, 
  Heart, 
  Settings,
  Search,
  LogOut,
  MapPin,
  ChevronDown,
  Filter,
  ListOrdered
} from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  // Data states
  const [cities, setCities] = useState([]);
  const [activities, setActivities] = useState([]);
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCityNames = [
    'Maldives', 'Bali', 'Singapore', 'Paris', 'London', 
    'Tokyo', 'Istanbul', 'Dubai', 'Vienna', 'Amsterdam', 
    'New York City', 'Sydney'
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/v1/dashboard', { credentials: 'include' });
        const data = await res.json();
        
        if (res.ok && data.data) {
          const dashboardData = data.data;
          
          if (dashboardData.user) {
            useAuthStore.getState().setUser(dashboardData.user);
          }
          
          setCities(dashboardData.topRegionalSelections || []);
          setActivities(dashboardData.topActivities || []);
          setSavedDestinations(dashboardData.savedDestinations || []);
          setTrips(dashboardData.trips || []);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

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
        <div className={`flex items-center gap-3 px-4 py-6 mb-4 ${isSidebarExpanded ? 'justify-start' : 'justify-center'}`}>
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
          <NavItem icon={<LayoutDashboard />} label="Dashboard" active isExpanded={isSidebarExpanded} />
          <NavItem icon={<PlaneTakeoff />} label="My Trips" isExpanded={isSidebarExpanded} />
          <NavItem icon={<Compass />} label="Discover" isExpanded={isSidebarExpanded} />
          <NavItem icon={<Calendar />} label="Calendar" isExpanded={isSidebarExpanded} />
          <NavItem icon={<Wallet />} label="Budget" isExpanded={isSidebarExpanded} />
          <NavItem icon={<Heart />} label="Saved" isExpanded={isSidebarExpanded} />
        </nav>

        <div className="mt-auto p-3 border-t border-border">
          <NavItem icon={<Settings />} label="Settings" isExpanded={isSidebarExpanded} />
        </div>
      </aside>

      {/* Main Content (Full Width) */}
      <main className="lg:pl-20 flex-1 flex flex-col h-screen overflow-y-auto transition-all duration-300 w-full">
        {/* Header */}
        <header className="flex items-center justify-between p-4 lg:px-8 lg:py-4 bg-surface/80 backdrop-blur-md border-b border-border sticky top-0 z-30">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <PlaneTakeoff className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-primary-text">GlobeTrotter</span>
          </div>
          
          <div className="hidden lg:block">
             <h1 className="text-xl font-bold text-primary-text">Dashboard</h1>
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

        {/* Dashboard Content */}
        <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full space-y-10 pb-24 lg:pb-8">
          
          {/* Hero Banner Carousel */}
          <div className="relative w-full h-[300px] md:h-[400px] rounded-3xl overflow-hidden shadow-lg group">
            <img 
              src="/dashboard_banner.jpg" 
              alt="Tropical Beach Destination" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 md:p-12">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">Discover Your Next Adventure</h2>
              <p className="text-white/90 text-lg max-w-2xl">Explore breathtaking destinations and plan the trip of a lifetime with GlobeTrotter.</p>
            </div>
          </div>

          {/* Search & Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-surface p-4 rounded-2xl shadow-sm border border-border">
            <div className="relative w-full md:w-96 flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-secondary-text" />
              <input 
                type="text" 
                placeholder="Search destinations, activities..." 
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
              <Button variant="outline" className="rounded-xl flex-shrink-0">
                <Filter className="w-4 h-4 mr-2" />
                Group by
              </Button>
              <Button variant="outline" className="rounded-xl flex-shrink-0">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" className="rounded-xl flex-shrink-0">
                <ListOrdered className="w-4 h-4 mr-2" />
                Sort by...
              </Button>
            </div>
          </div>

          {/* Top Regional Selections */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-primary-text">Top Regional Selections</h3>
            </div>
            <div className="flex gap-5 overflow-x-auto pb-6 scrollbar-hide snap-x scroll-smooth -mx-4 px-4 lg:mx-0 lg:px-0">
              {cities.length > 0 ? cities.map((city) => (
                <div key={city.id} className="flex-none w-[280px] group cursor-pointer snap-start">
                  <div className="h-[340px] rounded-3xl overflow-hidden relative mb-4 shadow-sm group-hover:shadow-xl transition-all duration-300">
                    <img 
                      src={city.image_url || `https://source.unsplash.com/400x600/?${encodeURIComponent(city.name)}`} 
                      alt={city.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => { e.target.closest('.group').style.display = 'none'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="px-2">
                    <h4 className="font-bold text-xl text-primary-text">{city.name}</h4>
                    <p className="text-secondary-text flex items-center gap-1 mt-1">
                      <MapPin className="w-4 h-4" /> {city.country_name}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="text-secondary-text py-10 w-full text-center bg-surface rounded-2xl border border-dashed border-border">
                  {loading ? 'Loading cities...' : 'No cities found. (Database might be empty)'}
                </div>
              )}
            </div>
          </section>

          {/* Top Activities */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-primary-text">Top Activities</h3>
            </div>
            <div className="flex gap-5 overflow-x-auto pb-6 scrollbar-hide snap-x scroll-smooth -mx-4 px-4 lg:mx-0 lg:px-0">
              {activities.length > 0 ? activities.slice(0, 10).map((activity) => (
                <div key={activity.id} className="flex-none w-[320px] group cursor-pointer snap-start">
                  <div className="h-[200px] rounded-3xl overflow-hidden relative mb-4 shadow-sm group-hover:shadow-md transition-all duration-300">
                    <img 
                      src={activity.image_url || `https://source.unsplash.com/400x300/?${encodeURIComponent(activity.name)}`} 
                      alt={activity.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.closest('.group').style.display = 'none'; }}
                    />
                  </div>
                  <div className="px-2">
                    <h4 className="font-bold text-lg text-primary-text line-clamp-1">{activity.name}</h4>
                    <p className="text-secondary-text text-sm flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" /> {activity.city?.name}, {activity.city?.country_name}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="text-secondary-text py-10 w-full text-center bg-surface rounded-2xl border border-dashed border-border">
                  {loading ? 'Loading activities...' : 'No activities found.'}
                </div>
              )}
            </div>
          </section>

          {/* Saved Destinations */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-primary-text">Saved Destinations</h3>
            </div>
            <div className="flex gap-5 overflow-x-auto pb-6 scrollbar-hide snap-x scroll-smooth -mx-4 px-4 lg:mx-0 lg:px-0">
              {savedDestinations.length > 0 ? savedDestinations.map((saved) => (
                <div key={saved.city_id} className="flex-none w-[240px] group cursor-pointer snap-start">
                  <div className="h-[160px] rounded-2xl overflow-hidden relative mb-3 shadow-sm group-hover:shadow-md transition-all">
                    <img 
                      src={saved.city?.image_url || `https://source.unsplash.com/400x300/?${encodeURIComponent(saved.city?.name || 'travel')}`} 
                      alt={saved.city?.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.closest('.group').style.display = 'none'; }}
                    />
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-red-500 shadow-sm">
                      <Heart className="w-4 h-4 fill-current" />
                    </div>
                  </div>
                  <div className="px-1">
                    <h4 className="font-bold text-primary-text">{saved.city?.name}</h4>
                    <p className="text-secondary-text text-sm">{saved.city?.country_name}</p>
                  </div>
                </div>
              )) : (
                <div className="text-secondary-text py-10 w-full text-center bg-surface rounded-2xl border border-dashed border-border">
                  {loading ? 'Loading saved destinations...' : 'No saved destinations yet.'}
                </div>
              )}
            </div>
          </section>

          {/* Your Trips */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-primary-text">Your Trips</h3>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide snap-x scroll-smooth -mx-4 px-4 lg:mx-0 lg:px-0">
              {trips.length > 0 ? trips.map((trip) => (
                <div key={trip.id} className="flex-none w-[340px] h-[450px] relative overflow-hidden flex flex-col snap-start group cursor-pointer hover:shadow-2xl transition-all duration-300 border border-border/10 rounded-3xl bg-gray-100">
                  <img 
                    src={trip.cover_photo_url || `https://source.unsplash.com/600x800/?travel,${encodeURIComponent(trip.name)}`} 
                    alt={trip.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    onError={(e) => { e.target.closest('.group').style.display = 'none'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5 opacity-80 group-hover:opacity-95 transition-opacity duration-300" />
                  
                  <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                    <div className="mb-2 inline-flex items-center gap-2 text-white/90 text-sm font-medium">
                      <Calendar className="w-4 h-4" />
                      {new Date(trip.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(trip.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <h4 className="font-bold text-2xl mb-2">{trip.name}</h4>
                    <p className="text-sm text-white/80 line-clamp-2">
                      {trip.description || 'Get ready for an amazing journey.'}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="text-secondary-text py-12 w-full text-center bg-surface rounded-2xl border border-dashed border-border">
                  {loading ? 'Loading your trips...' : "You haven't planned any trips yet. Time to start exploring!"}
                </div>
              )}
            </div>
          </section>

        </div>
      </main>

      {/* Create Trip FAB (Fixed Bottom Right) */}
      <div className="fixed bottom-20 lg:bottom-8 right-6 z-50">
        <Button size="lg" className="rounded-full shadow-[0_8px_30px_rgb(15,76,92,0.3)] hover:shadow-[0_8px_30px_rgb(15,76,92,0.5)] hover:-translate-y-1 transition-all duration-300 h-14 px-6 text-base font-semibold border border-white/10">
          <PlaneTakeoff className="w-5 h-5 mr-2" />
          Create Trip
        </Button>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-md border-t border-border flex items-center justify-around p-3 z-50 pb-safe">
        <MobileNavItem icon={<LayoutDashboard />} active />
        <MobileNavItem icon={<PlaneTakeoff />} />
        <MobileNavItem icon={<Compass />} />
        <MobileNavItem icon={<Calendar />} />
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active, isExpanded }) {
  return (
    <a 
      href="#" 
      className={`flex items-center rounded-xl transition-all duration-200 group ${
        active 
          ? 'bg-primary/10 text-primary font-medium' 
          : 'text-secondary-text hover:bg-gray-50 hover:text-primary-text'
      } ${isExpanded ? 'px-4 py-3 gap-3' : 'px-0 py-3 justify-center'}`}
      title={!isExpanded ? label : undefined}
    >
      <div className={`transition-transform duration-200 ${!isExpanded && 'group-hover:scale-110'}`}>
        {React.cloneElement(icon, { className: 'w-6 h-6 flex-shrink-0' })}
      </div>
      {isExpanded && <span className="whitespace-nowrap">{label}</span>}
    </a>
  );
}

function MobileNavItem({ icon, active }) {
  return (
    <a 
      href="#" 
      className={`p-3 rounded-2xl transition-colors ${
        active ? 'bg-primary/10 text-primary' : 'text-secondary-text hover:bg-gray-50'
      }`}
    >
      {React.cloneElement(icon, { className: 'w-6 h-6' })}
    </a>
  );
}

import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { 
  PlaneTakeoff, 
  Calendar, 
  MapPin,
  Heart,
  Search,
  Filter,
  ListOrdered
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();

  // Data states
  const [cities, setCities] = useState([]);
  const [activities, setActivities] = useState([]);
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <AppLayout 
      title="Dashboard" 
      subtitle="Discover destinations, top activities, and track your journeys."
    >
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

        {/* Search & Filters (Free-standing) */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex-1 relative w-full">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-secondary-text" />
            <input 
              type="text" 
              placeholder="Search destinations, activities..." 
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-surface border border-border/80 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-primary-text placeholder:text-secondary-text/60 transition-all shadow-sm text-sm"
            />
          </div>
          <div className="flex gap-2.5 overflow-x-auto scrollbar-hide w-full md:w-auto pb-1 md:pb-0">
            <Button variant="outline" className="rounded-2xl bg-surface border-border/80 hover:bg-gray-50 text-secondary-text hover:text-primary-text shadow-sm flex-shrink-0 px-4 py-3 h-auto text-sm font-medium">
              <Filter className="w-4 h-4 mr-2" />
              Group by
            </Button>
            <Button variant="outline" className="rounded-2xl bg-surface border-border/80 hover:bg-gray-50 text-secondary-text hover:text-primary-text shadow-sm flex-shrink-0 px-4 py-3 h-auto text-sm font-medium">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" className="rounded-2xl bg-surface border-border/80 hover:bg-gray-50 text-secondary-text hover:text-primary-text shadow-sm flex-shrink-0 px-4 py-3 h-auto text-sm font-medium">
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
                {loading ? 'Loading cities...' : 'No cities found.'}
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
                  <h4 className="font-bold text-lg text-primary-text">{activity.name}</h4>
                  <p className="text-secondary-text text-sm flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" /> {activity.city?.name}, {activity.city?.country_name}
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

      {/* Create Trip FAB (Fixed Bottom Right) */}
      <div className="fixed bottom-20 lg:bottom-8 right-6 z-50">
        <Button 
          size="lg" 
          onClick={() => navigate('/trips/create')}
          className="rounded-full shadow-[0_8px_30px_rgb(15,76,92,0.3)] hover:shadow-[0_8px_30px_rgb(15,76,92,0.5)] hover:-translate-y-1 transition-all duration-300 h-14 px-6 text-base font-semibold border border-white/10"
        >
          <PlaneTakeoff className="w-5 h-5 mr-2" />
          Create Trip
        </Button>
      </div>
    </AppLayout>
  );
}

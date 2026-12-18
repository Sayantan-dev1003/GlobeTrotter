import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { Search, Globe, ArrowRight, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PublicItineraries() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/v1/trips/shared/public', { credentials: 'include' });
        const data = await res.json();
        if (res.ok && data.data) {
          setTrips(Array.isArray(data.data) ? data.data : []);
        } else {
          console.error('Failed to fetch public trips:', data.error?.message);
        }
      } catch (error) {
        console.error('Error fetching public trips:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

  const filteredTrips = trips.filter(t => 
    t.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppLayout 
      title="Public Itineraries" 
      subtitle="Discover and clone trips shared by the GlobeTrotter community."
    >
      <div className="p-4 lg:p-8 max-w-6xl mx-auto w-full pb-24 lg:pb-8 space-y-8">
        
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex-1 relative w-full">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-secondary-text" />
            <input 
              type="text" 
              placeholder="Search public trips..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-surface border border-border/80 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-primary-text placeholder:text-secondary-text/60 transition-all shadow-sm text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-secondary-text font-medium text-sm animate-pulse">Loading public itineraries...</p>
          </div>
        ) : filteredTrips.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-surface border border-border/60 rounded-3xl shadow-sm">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <Globe className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-primary-text mb-2">No public itineraries found</h3>
            <p className="text-secondary-text text-sm max-w-sm mb-5">
              {searchQuery ? "No public trips match your search query." : "There are currently no public trips shared by the community."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTrips.map(trip => (
              <div 
                key={trip.id} 
                className="bg-surface rounded-3xl border border-border/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col cursor-pointer"
                onClick={() => navigate(`/share/${trip.shareToken}`)}
              >
                <div className="h-48 relative overflow-hidden bg-gray-100">
                  <img 
                    src={trip.cover_photo_url || trip.coverPhotoUrl || `https://source.unsplash.com/800x600/?travel,${encodeURIComponent(trip.name)}`} 
                    alt={trip.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    onError={(e) => { 
                      e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'; 
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/20 text-xs font-semibold text-white shadow-sm">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-primary-text mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                      {trip.name}
                    </h3>
                    <p className="text-sm text-secondary-text line-clamp-2 leading-relaxed">
                      {trip.description || 'Embark on an unforgettable adventure crafted just for you.'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border/60 flex items-center justify-end gap-3 mt-4">
                    <Button 
                      size="sm"
                      className="rounded-xl px-4 py-2 text-xs font-semibold shadow-soft"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        navigate(`/public/trips/${trip.id}`); 
                      }}
                    >
                      View Itinerary
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

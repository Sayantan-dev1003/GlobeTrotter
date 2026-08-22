import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { Search, Calendar, Plus, Compass, ArrowRight, Clock, MapPin, Sparkles, Share2, Globe, CheckCircle2, Copy, X, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MyTrips() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'upcoming' | 'ongoing' | 'completed'

  // Public Sharing State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareData, setShareData] = useState(null);
  const [sharingTrip, setSharingTrip] = useState(null);
  const [isSharing, setIsSharing] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const handleShareTrip = async (trip) => {
    setSharingTrip(trip);
    setIsSharing(true);
    try {
      const res = await fetch(`/api/v1/trips/${trip.id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok && data.data) {
        const fullUrl = `${window.location.origin}/share/${data.data.shareToken}`;
        setShareData({
          ...data.data,
          tripName: trip.name,
          fullUrl
        });
        setIsShareModalOpen(true);
      } else {
        alert(data.error?.message || 'Failed to share itinerary to public.');
      }
    } catch (err) {
      console.error('Error sharing itinerary:', err);
      alert('Error sharing itinerary to public.');
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyShareUrl = () => {
    if (!shareData?.fullUrl) return;
    navigator.clipboard.writeText(shareData.fullUrl);
    setCopiedShareLink(true);
    setTimeout(() => setCopiedShareLink(false), 2000);
  };

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/v1/trips', { credentials: 'include' });
        const data = await res.json();

        if (res.ok && data.data) {
          setTrips(Array.isArray(data.data) ? data.data : []);
        } else {
          console.error('Failed to fetch trips:', data.error?.message);
        }
      } catch (error) {
        console.error('Error fetching trips:', error);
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

  // Accurate date string comparison (YYYY-MM-DD)
  const d = new Date();
  const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const getStartDateStr = (t) => (t.start_date || t.startDate || '').slice(0, 10);
  const getEndDateStr = (t) => (t.end_date || t.endDate || '').slice(0, 10);

  // 1. Ongoing: current date is in the range of trip (startDate <= today <= endDate)
  const ongoingTrips = filteredTrips.filter(t => {
    const s = getStartDateStr(t);
    const e = getEndDateStr(t);
    return s && e && s <= todayStr && e >= todayStr;
  });

  // 2. Upcoming: trip date is in the future (startDate > today)
  const upcomingTrips = filteredTrips.filter(t => {
    const s = getStartDateStr(t);
    return s && s > todayStr;
  });

  // 3. Completed: trip date range crossed (endDate < today)
  const completedTrips = filteredTrips.filter(t => {
    const e = getEndDateStr(t);
    return e && e < todayStr;
  });

  const getStatusBadge = (type) => {
    switch(type) {
      case 'ongoing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Ongoing
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 backdrop-blur-md">
            <Clock className="w-3 h-3" />
            Upcoming
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-500/10 text-gray-600 border border-gray-500/20 backdrop-blur-md">
            Completed
          </span>
        );
      default:
        return null;
    }
  };

  const renderTripSection = (title, tripList, statusType) => {
    // If no trips in this category, do not display the section
    if (!tripList || tripList.length === 0) return null;

    return (
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-bold text-primary-text">{title}</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-surface border border-border text-xs font-semibold text-secondary-text shadow-sm">
              {tripList.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tripList.map(trip => (
            <div 
              key={trip.id} 
              className="bg-surface rounded-3xl border border-border/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col cursor-pointer"
              onClick={() => navigate(`/trips/${trip.id}`)}
            >
              {/* Trip Banner Image */}
              <div className="h-56 relative overflow-hidden bg-gray-100">
                <img 
                  src={trip.cover_photo_url || trip.coverPhotoUrl || `https://source.unsplash.com/800x600/?travel,${encodeURIComponent(trip.name)}`} 
                  alt={trip.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  onError={(e) => { 
                    e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'; 
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                
                {/* Top Bar on Image */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  {getStatusBadge(statusType)}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-xs font-bold text-white shadow-sm">
                    <MapPin className="w-3 h-3 text-accent" />
                    {trip.stopCount || 0} {(trip.stopCount) === 1 ? 'City' : 'Cities'}
                  </div>
                </div>

                {/* Date Pill at bottom of image */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/20 text-xs font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(trip.start_date || trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {' — '}
                    {new Date(trip.end_date || trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-xl font-bold text-primary-text group-hover:text-primary transition-colors line-clamp-1">
                    {trip.name}
                  </h4>
                  <p className="text-secondary-text text-sm mt-2 line-clamp-2 leading-relaxed">
                    {trip.description || 'Embark on an unforgettable adventure crafted just for you.'}
                  </p>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="rounded-xl px-3.5 py-2 text-xs font-semibold hover:bg-primary/5 hover:border-primary/40 transition-colors"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        navigate(`/trips/${trip.id}/build`); 
                      }}
                    >
                      <Compass className="w-3.5 h-3.5 mr-1.5 text-primary" />
                      View Itinerary
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="rounded-xl px-3 py-2 text-xs font-semibold border-primary/20 bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        handleShareTrip(trip); 
                      }}
                      title="Share to Public Itineraries"
                    >
                      <Share2 className="w-3.5 h-3.5 mr-1" />
                      Share
                    </Button>
                  </div>

                  <Button 
                    size="sm"
                    className="rounded-xl px-4 py-2 text-xs font-semibold shadow-soft ml-auto"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      navigate(`/trips/${trip.id}`); 
                    }}
                  >
                    View Trip
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const hasAnyTrips = ongoingTrips.length > 0 || upcomingTrips.length > 0 || completedTrips.length > 0;

  const currentVisibleTrips = 
    statusFilter === 'upcoming' ? upcomingTrips :
    statusFilter === 'ongoing' ? ongoingTrips :
    statusFilter === 'completed' ? completedTrips :
    filteredTrips;

  return (
    <AppLayout 
      title="Your Travel Journeys" 
      subtitle="Manage and explore all your planned trips and custom itineraries."
    >
      <div className="p-4 lg:p-8 max-w-6xl mx-auto w-full pb-24 lg:pb-8 space-y-8">
        
        {/* Search & Status Filter & New Trip Control Bar */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          
          {/* Search Box */}
          <div className="flex-1 relative w-full">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-secondary-text" />
            <input 
              type="text" 
              placeholder="Search your trips by name or description..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-surface border border-border/80 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-primary-text placeholder:text-secondary-text/60 transition-all shadow-sm text-sm"
            />
          </div>

          {/* Status Filter Pills & New Trip Button */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 justify-between lg:justify-end">
            
            {/* Status Filter Buttons */}
            <div className="flex items-center p-1 bg-surface border border-border/80 rounded-2xl shadow-xs overflow-x-auto">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  statusFilter === 'all'
                    ? 'bg-primary text-white shadow-soft'
                    : 'text-secondary-text hover:text-primary-text hover:bg-gray-100/60'
                }`}
              >
                <span>All</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  statusFilter === 'all' ? 'bg-white/20 text-white' : 'bg-gray-100 text-secondary-text'
                }`}>
                  {filteredTrips.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter('upcoming')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  statusFilter === 'upcoming'
                    ? 'bg-primary text-white shadow-soft'
                    : 'text-secondary-text hover:text-primary-text hover:bg-gray-100/60'
                }`}
              >
                <span>Upcoming</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  statusFilter === 'upcoming' ? 'bg-white/20 text-white' : 'bg-gray-100 text-secondary-text'
                }`}>
                  {upcomingTrips.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter('ongoing')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  statusFilter === 'ongoing'
                    ? 'bg-primary text-white shadow-soft'
                    : 'text-secondary-text hover:text-primary-text hover:bg-gray-100/60'
                }`}
              >
                <span>Ongoing</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  statusFilter === 'ongoing' ? 'bg-white/20 text-white' : 'bg-gray-100 text-secondary-text'
                }`}>
                  {ongoingTrips.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter('completed')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  statusFilter === 'completed'
                    ? 'bg-primary text-white shadow-soft'
                    : 'text-secondary-text hover:text-primary-text hover:bg-gray-100/60'
                }`}
              >
                <span>Completed</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  statusFilter === 'completed' ? 'bg-white/20 text-white' : 'bg-gray-100 text-secondary-text'
                }`}>
                  {completedTrips.length}
                </span>
              </button>
            </div>

            {/* New Trip Button */}
            <Button 
              className="rounded-2xl px-5 py-3 h-auto text-xs font-bold shadow-soft flex items-center justify-center flex-shrink-0"
              onClick={() => navigate('/trips/create')}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              New Trip
            </Button>
          </div>

        </div>

        {/* Trips Content */}
        {loading ? (
          <div className="text-center py-20">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-secondary-text text-sm">Loading your trips...</p>
          </div>
        ) : !hasAnyTrips || currentVisibleTrips.length === 0 ? (
          <div className="py-16 px-6 text-center bg-surface rounded-3xl border border-dashed border-border flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/5 text-primary flex items-center justify-center mb-3">
              <Compass className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold text-primary-text mb-1">
              {statusFilter !== 'all' ? `No ${statusFilter} trips found` : 'No trips found'}
            </h4>
            <p className="text-secondary-text text-sm max-w-sm mb-5">
              {searchQuery 
                ? "No trips match your search query." 
                : statusFilter !== 'all' 
                ? `You currently don't have any ${statusFilter} travel journeys.` 
                : "Ready to explore? Create your first trip and start crafting your custom itinerary."}
            </p>
            <Button 
              onClick={() => navigate('/trips/create')}
              className="rounded-2xl px-6 py-2.5 text-sm font-semibold shadow-soft"
            >
              <Plus className="w-4 h-4 mr-2" />
              Plan a Trip
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {(statusFilter === 'all' || statusFilter === 'ongoing') && renderTripSection('Ongoing', ongoingTrips, 'ongoing')}
            {(statusFilter === 'all' || statusFilter === 'upcoming') && renderTripSection('Upcoming', upcomingTrips, 'upcoming')}
            {(statusFilter === 'all' || statusFilter === 'completed') && renderTripSection('Completed', completedTrips, 'completed')}
          </div>
        )}
      </div>

      {/* Share Itinerary to Public Modal */}
      {isShareModalOpen && shareData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-3xl max-w-md w-full p-6 shadow-2xl border border-border/80 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <button 
                onClick={() => setIsShareModalOpen(false)}
                className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-secondary-text hover:text-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-xl font-bold text-primary-text mb-1">Itinerary Published to Public!</h3>
            <p className="text-secondary-text text-sm mb-6 leading-relaxed">
              Your itinerary for <strong className="text-primary-text">{shareData.tripName}</strong> is now live in <strong>Public Itineraries</strong>. Anyone with this link can view and copy it.
            </p>

            <div className="space-y-3 mb-6">
              <label className="text-xs font-bold text-secondary-text uppercase tracking-wider">Public Share Link</label>
              <div className="flex items-center gap-2 bg-background p-2 rounded-2xl border border-border/80">
                <input 
                  type="text" 
                  readOnly 
                  value={shareData.fullUrl}
                  className="flex-1 bg-transparent px-2 text-xs font-mono text-primary-text outline-none truncate"
                />
                <Button 
                  size="sm" 
                  onClick={handleCopyShareUrl}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold flex-shrink-0 transition-colors ${
                    copiedShareLink ? 'bg-emerald-600 text-white' : 'shadow-soft'
                  }`}
                >
                  {copiedShareLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1" /> Copy Link
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button 
                variant="outline" 
                className="flex-1 rounded-2xl py-3 text-xs font-semibold"
                onClick={() => {
                  setIsShareModalOpen(false);
                  navigate('/public-itineraries');
                }}
              >
                <Globe className="w-4 h-4 mr-1.5" />
                View Public Itineraries
              </Button>
              <Button 
                className="flex-1 rounded-2xl py-3 text-xs font-semibold shadow-soft"
                onClick={() => setIsShareModalOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

    </AppLayout>
  );
}

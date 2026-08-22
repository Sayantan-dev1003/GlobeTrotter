import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar as CalendarIcon, MapPin, DollarSign, List, Calendar, ArrowLeft, AlertCircle } from 'lucide-react';

export default function ViewItinerary() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('list');
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchItinerary = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`/api/v1/trips/${id}/itinerary`, { credentials: 'include' });
        const data = await res.json();
        if (res.ok && data.data) {
          setTrip(data.data);
        } else {
          setError(data.error?.message || 'Failed to load itinerary.');
        }
      } catch {
        setError('Unable to reach the server. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };
    fetchItinerary();
  }, [id]);

  /* ── helpers ── */
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const date = new Date();
    date.setHours(+h, +m);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  /* ── calculate total budget from stops/activities ── */
  const totalBudget = trip?.stops?.reduce((acc, stop) =>
    acc + (stop.activities?.reduce((a, act) => a + (act.estimatedCost || 0), 0) || 0), 0) || 0;

  return (
    <AppLayout
      title="Trip Itinerary"
      subtitle="Review the full schedule and timeline for your journey."
    >
      <div className="p-4 lg:p-8 max-w-4xl mx-auto w-full pb-24">

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-secondary-text text-sm">Loading itinerary...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-14 h-14 rounded-2xl bg-error/10 text-error flex items-center justify-center">
              <AlertCircle className="w-7 h-7" />
            </div>
            <p className="text-primary-text font-semibold">{error}</p>
            <Button variant="outline" className="rounded-xl" onClick={() => navigate('/trips')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Trips
            </Button>
          </div>
        )}

        {/* Content */}
        {!loading && !error && trip && (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
              <div>
                <Button variant="ghost" className="mb-4 pl-0 text-secondary-text hover:text-primary-text" onClick={() => navigate('/trips')}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Trips
                </Button>
                <h2 className="text-4xl font-bold text-primary-text mb-2">{trip.trip?.name}</h2>
                <div className="flex items-center gap-4 text-secondary-text font-medium flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <CalendarIcon className="w-4 h-4" />
                    {formatDate(trip.trip?.startDate)} — {formatDate(trip.trip?.endDate)}
                  </div>
                  {totalBudget > 0 && (
                    <>
                      <div className="w-1.5 h-1.5 rounded-full bg-border" />
                      <div className="flex items-center gap-1.5 text-success">
                        <DollarSign className="w-4 h-4" />
                        Est. {totalBudget.toLocaleString()}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex bg-surface border border-border p-1 rounded-xl self-start">
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'ghost'}
                  className={`rounded-lg px-4 ${viewMode === 'list' ? 'shadow-sm' : ''}`}
                  onClick={() => setViewMode('list')}
                >
                  <List className="w-4 h-4 mr-2" />
                  List
                </Button>
                <Button
                  variant={viewMode === 'calendar' ? 'primary' : 'ghost'}
                  className={`rounded-lg px-4 ${viewMode === 'calendar' ? 'shadow-sm' : ''}`}
                  onClick={() => setViewMode('calendar')}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Calendar
                </Button>
              </div>
            </div>

            {/* Empty stops */}
            {(!trip.stops || trip.stops.length === 0) && (
              <div className="bg-surface rounded-3xl border border-dashed border-border p-14 text-center">
                <MapPin className="w-12 h-12 text-border mx-auto mb-4" />
                <h3 className="text-xl font-bold text-primary-text mb-2">No stops added yet</h3>
                <p className="text-secondary-text mb-6">Add cities and activities in the itinerary builder.</p>
                <Button className="rounded-2xl px-6" onClick={() => navigate(`/trips/${id}/build`)}>
                  Build Itinerary
                </Button>
              </div>
            )}

            {/* Timeline — List View */}
            {viewMode === 'list' && trip.stops && trip.stops.length > 0 && (
              <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-border before:via-border before:to-transparent">
                {trip.stops.map((stop, stopIdx) => (
                  <div key={stop.id || stopIdx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 absolute left-0 md:left-1/2 -translate-x-1/2">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] ml-auto md:ml-0 md:group-even:pr-10 md:group-odd:pl-10">
                      <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm hover:shadow-md transition-shadow">
                        <div className="mb-4 pb-4 border-b border-border">
                          <span className="text-primary font-bold text-sm tracking-wider uppercase">
                            {formatDate(stop.startDate)} — {formatDate(stop.endDate)}
                          </span>
                          <h4 className="text-xl font-bold text-primary-text mt-1">
                            {stop.city?.name}{stop.city?.countryName ? `, ${stop.city.countryName}` : ''}
                          </h4>
                        </div>
                        {stop.activities && stop.activities.length > 0 ? (
                          <div className="space-y-4">
                            {stop.activities.map((activity, actIdx) => (
                              <div key={activity.id || actIdx} className="flex gap-4">
                                <div className="text-sm font-semibold text-secondary-text w-20 pt-0.5 shrink-0">
                                  {formatTime(activity.startTime)}
                                </div>
                                <div className="flex-1">
                                  <h5 className="font-semibold text-primary-text">{activity.name}</h5>
                                  {activity.estimatedCost > 0 && (
                                    <p className="text-sm text-success font-medium flex items-center mt-1">
                                      <DollarSign className="w-3 h-3 mr-0.5" />
                                      {activity.estimatedCost} {activity.currencyCode || ''}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-secondary-text text-sm italic">No activities added for this stop.</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Calendar View */}
            {viewMode === 'calendar' && (
              <div className="bg-surface rounded-3xl border border-dashed border-border p-12 text-center">
                <Calendar className="w-16 h-16 text-border mx-auto mb-4" />
                <h3 className="text-xl font-bold text-primary-text mb-2">Calendar View</h3>
                <p className="text-secondary-text">A visual calendar grid will be displayed here.</p>
              </div>
            )}
          </>
        )}

      </div>
    </AppLayout>
  );
}

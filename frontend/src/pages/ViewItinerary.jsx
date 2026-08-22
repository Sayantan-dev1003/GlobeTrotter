import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { useNavigate, useParams } from 'react-router-dom';
<<<<<<< HEAD
import { Calendar as CalendarIcon, MapPin, DollarSign, List, Calendar, ArrowLeft, AlertCircle } from 'lucide-react';
=======
import { 
  Calendar as CalendarIcon, 
  MapPin, 
  DollarSign, 
  Clock, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Edit3, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  X, 
  Compass, 
  Building2,
  CalendarDays,
  Coins,
  Search,
  AlertCircle
} from 'lucide-react';

const COUNTRY_CURRENCY_MAP = {
  'FR': 'EUR', 'IT': 'EUR', 'DE': 'EUR', 'ES': 'EUR', 'NL': 'EUR', 'AT': 'EUR', 'GR': 'EUR', 'PT': 'EUR', 'BE': 'EUR',
  'GB': 'GBP', 'UK': 'GBP',
  'US': 'USD',
  'JP': 'JPY',
  'AE': 'AED',
  'ID': 'IDR',
  'TH': 'THB',
  'SG': 'SGD',
  'AU': 'AUD',
  'CA': 'CAD',
  'CH': 'CHF',
  'IN': 'INR'
};

const getCurrencyForCity = (city) => {
  if (city?.currency) return city.currency;
  if (city?.country_code && COUNTRY_CURRENCY_MAP[city.country_code]) {
    return COUNTRY_CURRENCY_MAP[city.country_code];
  }
  return 'EUR';
};
>>>>>>> d7ae9ff47d6a7e598d869fb9a0965262965bcd1c

export default function ViewItinerary() {
  const { id } = useParams();
  const navigate = useNavigate();
<<<<<<< HEAD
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
=======

  // Dynamic Data States
  const [trip, setTrip] = useState({
    id: id || '',
    name: 'Loading Journey...',
    startDate: '',
    endDate: '',
    budgetLimit: 0,
    budgetCurrency: 'EUR'
  });

  const [stops, setStops] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [cityActivities, setCityActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modal State for adding City / Stop
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [editingStop, setEditingStop] = useState(null);
  const [selectedCityId, setSelectedCityId] = useState('');
  const [cityStartDate, setCityStartDate] = useState('');
  const [cityEndDate, setCityEndDate] = useState('');
  const [cityNotes, setCityNotes] = useState('');
  const [citySearchQuery, setCitySearchQuery] = useState('');

  // Modal State for adding Activity
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [targetStop, setTargetStop] = useState(null);
  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [activityName, setActivityName] = useState('');
  const [activityDate, setActivityDate] = useState('');
  const [activityStartTime, setActivityStartTime] = useState('10:00');
  const [activityEndTime, setActivityEndTime] = useState('13:00');
  const [activityCost, setActivityCost] = useState('');
  const [activityCurrency, setActivityCurrency] = useState('EUR');
  const [activityNotes, setActivityNotes] = useState('');

  // Interactive Calendar State
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState('');

  // Fetch Trip, Itinerary Stops, and Cities from DB
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Fetch available cities from database
        try {
          const citiesRes = await fetch('/api/v1/cities/search?limit=100', { credentials: 'include' });
          const citiesData = await citiesRes.json();
          if (citiesRes.ok && citiesData.data) {
            setAvailableCities(citiesData.data);
          } else {
            // Fallback to dashboard API
            const dashRes = await fetch('/api/v1/dashboard', { credentials: 'include' });
            const dashData = await dashRes.json();
            if (dashRes.ok && dashData.data?.topRegionalSelections) {
              setAvailableCities(dashData.data.topRegionalSelections);
            }
          }
        } catch (e) {
          console.warn('Cities API fetch error:', e);
        }

        // 2. Fetch Trip Itinerary from database
        if (id) {
          try {
            const res = await fetch(`/api/v1/trips/${id}/itinerary`, { credentials: 'include' });
            const data = await res.json();
            if (res.ok && data.data) {
              if (data.data.trip) {
                const tripData = data.data.trip;
                const sDate = tripData.startDate ? tripData.startDate.slice(0, 10) : '';
                const eDate = tripData.endDate ? tripData.endDate.slice(0, 10) : '';
                const budgetVal = tripData.budgetLimit != null ? Number(tripData.budgetLimit) : (tripData.budget_limit != null ? Number(tripData.budget_limit) : 0);
                const currVal = tripData.budgetCurrency || tripData.budget_currency || 'EUR';
                
                setTrip({
                  id: tripData.id,
                  name: tripData.name || 'Trip Details',
                  startDate: sDate,
                  endDate: eDate,
                  budgetLimit: budgetVal,
                  budgetCurrency: currVal
                });
                if (sDate) {
                  setSelectedDate(sDate);
                  setCurrentCalendarDate(new Date(sDate));
                }
              }
              if (Array.isArray(data.data.stops)) {
                setStops(data.data.stops.map((s, idx) => ({
                  id: s.id,
                  order: s.order || idx + 1,
                  cityId: s.city?.id || s.city_id,
                  city: s.city || { name: 'Unknown City', country_name: '' },
                  startDate: s.startDate ? s.startDate.slice(0, 10) : '',
                  endDate: s.endDate ? s.endDate.slice(0, 10) : '',
                  notes: s.notes || '',
                  activities: (s.activities || []).map((a, aIdx) => ({
                    id: a.id,
                    order: a.order || aIdx + 1,
                    name: a.activity?.name || a.name || 'Activity',
                    activityDate: a.activityDate ? a.activityDate.slice(0, 10) : '',
                    startTime: a.startTime || '10:00',
                    endTime: a.endTime || '12:00',
                    estimatedCost: a.estimatedCost ? Number(a.estimatedCost) : 0,
                    currencyCode: a.currencyCode || getCurrencyForCity(s.city),
                    notes: a.notes || ''
                  }))
                })));
              }
            } else {
              // Try fetching trip by id directly
              const tripRes = await fetch(`/api/v1/trips/${id}`, { credentials: 'include' });
              const tripData = await tripRes.json();
              if (tripRes.ok && tripData.data) {
                const t = tripData.data;
                const sDate = t.start_date || t.startDate ? (t.start_date || t.startDate).slice(0, 10) : '';
                const eDate = t.end_date || t.endDate ? (t.end_date || t.endDate).slice(0, 10) : '';
                const budgetVal = t.budgetLimit != null ? Number(t.budgetLimit) : (t.budget_limit != null ? Number(t.budget_limit) : 0);
                const currVal = t.budgetCurrency || t.budget_currency || 'EUR';

                setTrip({
                  id: t.id,
                  name: t.name,
                  startDate: sDate,
                  endDate: eDate,
                  budgetLimit: budgetVal,
                  budgetCurrency: currVal
                });
                if (sDate) {
                  setSelectedDate(sDate);
                  setCurrentCalendarDate(new Date(sDate));
                }
              }
            }
          } catch (err) {
            console.error('Error fetching itinerary from DB:', err);
          }
        }
      } catch (err) {
        console.error('Error in ViewItinerary mount:', err);
        setError('Failed to load trip from database.');
>>>>>>> d7ae9ff47d6a7e598d869fb9a0965262965bcd1c
      } finally {
        setLoading(false);
      }
    };
<<<<<<< HEAD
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
=======

    fetchData();
  }, [id]);

  // Fetch activities dynamically from DB when opening Activity modal for a city
  const fetchActivitiesForCity = async (cityId) => {
    try {
      setActivitiesLoading(true);
      const res = await fetch(`/api/v1/activities/search?cityId=${cityId}&limit=50`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.data) {
        setCityActivities(data.data);
      } else {
        setCityActivities([]);
      }
    } catch (e) {
      console.warn('Error fetching city activities from DB:', e);
      setCityActivities([]);
    } finally {
      setActivitiesLoading(false);
    }
  };

  // Calculate Total Estimated Cost dynamically
  const totalCost = stops.reduce((acc, stop) => {
    return acc + stop.activities.reduce((actAcc, act) => actAcc + (Number(act.estimatedCost) || 0), 0);
  }, 0);

  // Calendar Helpers
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = currentCalendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonth = () => setCurrentCalendarDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentCalendarDate(new Date(year, month + 1, 1));

  const getDateKey = (dayNum) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(dayNum).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const isDateInTripRange = (dateStr) => {
    if (!trip.startDate || !trip.endDate) return false;
    return dateStr >= trip.startDate && dateStr <= trip.endDate;
  };

  const getStopForDate = (dateStr) => {
    return stops.find(s => dateStr >= s.startDate && dateStr <= s.endDate);
  };

  const getActivitiesForDate = (dateStr) => {
    const acts = [];
    stops.forEach(s => {
      s.activities.forEach(a => {
        if (a.activityDate === dateStr) {
          acts.push({ ...a, cityName: s.city?.name || 'City' });
        }
      });
    });
    return acts;
  };

  // --- CITY / STOP ACTIONS (Connected to DB API) ---
  const openAddCityModal = () => {
    setEditingStop(null);
    const initialCity = availableCities[0];
    setSelectedCityId(initialCity ? initialCity.id : '');
    setCityStartDate(trip.startDate || '');
    setCityEndDate(trip.endDate || '');
    setCityNotes('');
    setCitySearchQuery('');
    setCityModalOpen(true);
  };

  const openEditCityModal = (stop) => {
    setEditingStop(stop);
    setSelectedCityId(stop.cityId || stop.city?.id);
    setCityStartDate(stop.startDate);
    setCityEndDate(stop.endDate);
    setCityNotes(stop.notes || '');
    setCitySearchQuery('');
    setCityModalOpen(true);
  };

  const handleSaveCity = async () => {
    const selectedCity = availableCities.find(c => c.id === selectedCityId) || availableCities[0];
    if (!selectedCity) return;

    if (editingStop) {
      // 1. Update existing stop in DB
      try {
        await fetch(`/api/v1/trips/${id}/stops/${editingStop.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            startDate: cityStartDate,
            endDate: cityEndDate,
            notes: cityNotes
          })
        });
      } catch (e) {
        console.warn('Backend update stop error:', e);
      }

      setStops(prev => prev.map(s => s.id === editingStop.id ? {
        ...s,
        cityId: selectedCity.id,
        city: selectedCity,
        startDate: cityStartDate,
        endDate: cityEndDate,
        notes: cityNotes
      } : s));
    } else {
      // 2. Add new sequential stop in DB
      const nextOrder = stops.length + 1;
      let newStopId = `stop-${Date.now()}`;

      try {
        const res = await fetch(`/api/v1/trips/${id}/stops`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            cityId: selectedCity.id,
            startDate: cityStartDate || trip.startDate,
            endDate: cityEndDate || trip.endDate,
            order: nextOrder,
            notes: cityNotes
          })
        });
        const data = await res.json();
        if (res.ok && data.data?.id) {
          newStopId = data.data.id;
        }
      } catch (e) {
        console.warn('Backend add stop error:', e);
      }

      const newStop = {
        id: newStopId,
        order: nextOrder,
        cityId: selectedCity.id,
        city: selectedCity,
        startDate: cityStartDate || trip.startDate,
        endDate: cityEndDate || trip.endDate,
        notes: cityNotes,
        activities: []
      };
      setStops(prev => [...prev, newStop]);
    }
    setCityModalOpen(false);
  };

  const handleDeleteStop = async (stopId) => {
    try {
      await fetch(`/api/v1/trips/${id}/stops/${stopId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
    } catch (e) {
      console.warn('Backend delete stop error:', e);
    }

    setStops(prev => {
      const filtered = prev.filter(s => s.id !== stopId);
      return filtered.map((s, idx) => ({ ...s, order: idx + 1 }));
    });
  };

  // --- ACTIVITY ACTIONS (Connected to DB API) ---
  const openAddActivityModal = (stop) => {
    setTargetStop(stop);
    setSelectedActivityId('');
    setActivityName('');
    setActivityDate(stop.startDate);
    setActivityStartTime('10:00');
    setActivityEndTime('13:00');
    setActivityCost('');
    setActivityCurrency(getCurrencyForCity(stop.city));
    setActivityNotes('');
    setActivityModalOpen(true);

    if (stop.city?.id || stop.cityId) {
      fetchActivitiesForCity(stop.city?.id || stop.cityId);
    }
  };

  const handleSelectCuratedActivity = (act) => {
    setSelectedActivityId(act.id);
    setActivityName(act.name);
    if (act.estimated_cost) setActivityCost(String(act.estimated_cost));
    if (act.currency_code) setActivityCurrency(act.currency_code);
  };

  const handleSaveActivity = async () => {
    if (!targetStop || !activityName.trim()) return;

    const nextActivityOrder = targetStop.activities.length + 1;
    let newActId = `act-${Date.now()}`;

    // POST to DB
    try {
      const payload = {
        activityId: selectedActivityId || undefined,
        name: activityName.trim(),
        activityDate: activityDate || targetStop.startDate,
        startTime: activityStartTime || '10:00',
        endTime: activityEndTime || '12:00',
        order: nextActivityOrder,
        estimatedCost: activityCost ? parseFloat(activityCost) : 0,
        currencyCode: activityCurrency || getCurrencyForCity(targetStop.city),
        notes: activityNotes
      };

      const res = await fetch(`/api/v1/trips/${id}/stops/${targetStop.id}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.data?.id) {
        newActId = data.data.id;
      }
    } catch (e) {
      console.warn('Backend add activity error:', e);
    }

    const newActivity = {
      id: newActId,
      order: nextActivityOrder,
      name: activityName.trim(),
      activityDate: activityDate || targetStop.startDate,
      startTime: activityStartTime || '10:00',
      endTime: activityEndTime || '12:00',
      estimatedCost: activityCost ? parseFloat(activityCost) : 0,
      currencyCode: activityCurrency || getCurrencyForCity(targetStop.city),
      notes: activityNotes
    };

    setStops(prev => prev.map(stop => {
      if (stop.id === targetStop.id) {
        return {
          ...stop,
          activities: [...stop.activities, newActivity]
        };
      }
      return stop;
    }));

    setActivityModalOpen(false);
  };

  const handleDeleteActivity = async (stopId, activityId) => {
    try {
      await fetch(`/api/v1/trips/${id}/stops/${stopId}/activities/${activityId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
    } catch (e) {
      console.warn('Backend delete activity error:', e);
    }

    setStops(prev => prev.map(stop => {
      if (stop.id === stopId) {
        const filtered = stop.activities.filter(a => a.id !== activityId);
        return {
          ...stop,
          activities: filtered.map((a, idx) => ({ ...a, order: idx + 1 }))
        };
      }
      return stop;
    }));
  };

  const filteredCities = availableCities.filter(c => 
    c.name?.toLowerCase().includes(citySearchQuery.toLowerCase()) || 
    c.country_name?.toLowerCase().includes(citySearchQuery.toLowerCase())
  );

  const selectedDateActivities = selectedDate ? getActivitiesForDate(selectedDate) : [];
  const selectedDateStop = selectedDate ? getStopForDate(selectedDate) : null;

  return (
    <AppLayout 
      title="Trip Details" 
      subtitle="Add cities, schedule activities, and manage your trip itinerary."
    >
      <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full pb-24 lg:pb-12 space-y-8">
        
        {/* Top Summary Bar */}
        <div className="bg-surface rounded-3xl border border-border/80 p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <button 
              onClick={() => navigate('/trips')} 
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-text hover:text-primary transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              Back to Trips
            </button>
            <h2 className="text-3xl md:text-4xl font-bold text-primary-text">{trip.name}</h2>
            <div className="flex flex-wrap items-center gap-4 text-secondary-text text-sm font-medium pt-1">
              {trip.startDate && (
                <div className="inline-flex items-center gap-1.5 bg-background px-3 py-1.5 rounded-xl border border-border">
                  <CalendarIcon className="w-4 h-4 text-primary" />
                  <span>{trip.startDate} — {trip.endDate}</span>
                </div>
              )}
              <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-200 font-semibold">
                <DollarSign className="w-4 h-4" />
                <span>
                  Est. Budget: {
                    trip.budgetLimit && Number(trip.budgetLimit) > 0 
                      ? Number(trip.budgetLimit).toLocaleString() 
                      : totalCost > 0 
                      ? totalCost.toLocaleString() 
                      : '0'
                  } {trip.budgetCurrency || 'EUR'}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-primary/5 text-primary px-3 py-1.5 rounded-xl border border-primary/10">
                <Building2 className="w-4 h-4" />
                <span>{stops.length} {stops.length === 1 ? 'City' : 'Cities'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              onClick={openAddCityModal}
              className="rounded-2xl px-6 py-3.5 h-auto text-sm font-semibold shadow-soft flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add City to Trip
            </Button>
          </div>
        </div>

        {/* 30:70 Ratio Split Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 30% SIDEBAR: Interactive Calendar & Day Details */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            
            {/* Interactive Month Calendar Card */}
            <div className="bg-surface rounded-3xl border border-border/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-base text-primary-text">{monthName}</h3>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={prevMonth} 
                    className="w-8 h-8 rounded-xl border border-border flex items-center justify-center text-secondary-text hover:text-primary hover:bg-gray-50 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={nextMonth} 
                    className="w-8 h-8 rounded-xl border border-border flex items-center justify-center text-secondary-text hover:text-primary hover:bg-gray-50 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-secondary-text/70 mb-2">
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium">
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-9" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dateStr = getDateKey(dayNum);
                  const inTrip = isDateInTripRange(dateStr);
                  const hasActivities = getActivitiesForDate(dateStr).length > 0;
                  const isSelected = selectedDate === dateStr;

                  return (
                    <button
                      key={dayNum}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`h-9 rounded-xl flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-primary text-white font-bold shadow-md scale-105' 
                          : inTrip 
                          ? 'bg-primary/10 text-primary font-semibold hover:bg-primary/20' 
                          : 'text-secondary-text hover:bg-gray-100'
                      }`}
                    >
                      <span>{dayNum}</span>
                      {hasActivities && (
                        <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-accent'}`} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-between text-xs text-secondary-text">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-md bg-primary/20 border border-primary/40 inline-block" />
                  Trip Range
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-accent inline-block" />
                  Activities
                </span>
              </div>
            </div>

            {/* Selected Date Summary Card */}
            <div className="bg-surface rounded-3xl border border-border/80 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <CalendarDays className="w-4 h-4" />
                  <span>{selectedDate || 'Select a Date'}</span>
                </div>
                {selectedDateStop && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                    {selectedDateStop.city?.name}
                  </span>
                )}
              </div>

              {selectedDateActivities.length > 0 ? (
                <div className="space-y-2.5">
                  {selectedDateActivities.map(act => (
                    <div key={act.id} className="p-3 rounded-2xl bg-background border border-border/60 text-xs flex justify-between items-center">
                      <div>
                        <p className="font-bold text-primary-text">{act.name}</p>
                        <p className="text-secondary-text mt-0.5">{act.startTime} — {act.endTime}</p>
                      </div>
                      <span className="font-bold text-emerald-600">
                        {act.estimatedCost} {act.currencyCode}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-secondary-text italic py-2">
                  No activities scheduled for this date.
                </p>
              )}
            </div>

          </div>

          {/* RIGHT 70%: Sequential Cities & Activities List */}
          <div className="lg:col-span-8 space-y-6">
            
            {loading ? (
              <div className="text-center py-20 bg-surface rounded-3xl border border-border">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-secondary-text text-sm">Loading trip itinerary from database...</p>
              </div>
            ) : stops.length === 0 ? (
              /* If NO cities are added yet: Full-length button with clean empty state */
              <div className="bg-surface rounded-3xl border-2 border-dashed border-border p-12 text-center flex flex-col items-center justify-center space-y-5">
                <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center">
                  <Compass className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-primary-text">No Cities Added to Your Trip Yet</h3>
                  <p className="text-secondary-text text-sm mt-1 max-w-md mx-auto">
                    Begin structuring your journey by adding your first destination city, travel dates, and memorable experiences.
                  </p>
                </div>
                <Button 
                  onClick={openAddCityModal}
                  size="lg"
                  className="w-full max-w-md py-4 rounded-2xl text-base font-semibold shadow-soft flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  + Add City to Trip
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Render Each City Stop Sequentially */}
                {stops.map((stop) => (
                  <div 
                    key={stop.id}
                    className="bg-surface rounded-3xl border border-border/80 overflow-hidden shadow-sm hover:shadow-md transition-all space-y-5 p-6 md:p-8 group"
                  >
                    {/* City Stop Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
                      <div className="flex items-center gap-4">
                        {/* Sequential Stop Order Badge */}
                        <div className="w-10 h-10 rounded-2xl bg-primary text-white font-bold flex items-center justify-center shadow-sm flex-shrink-0 text-sm">
                          #{stop.order}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-2xl font-bold text-primary-text">{stop.city?.name}</h3>
                            {stop.city?.country_name && (
                              <span className="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 text-secondary-text font-semibold border border-border">
                                {stop.city.country_name}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-secondary-text font-medium mt-1">
                            <span className="flex items-center gap-1">
                              <CalendarIcon className="w-3.5 h-3.5 text-primary" />
                              {stop.startDate} — {stop.endDate}
                            </span>
                            {stop.notes && <span>• {stop.notes}</span>}
                          </div>
                        </div>
                      </div>

                      {/* City Action Buttons */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button 
                          onClick={() => openEditCityModal(stop)}
                          className="p-2 rounded-xl text-secondary-text hover:text-primary hover:bg-primary/5 transition-colors cursor-pointer"
                          title="Edit City Details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteStop(stop.id)}
                          className="p-2 rounded-xl text-secondary-text hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete City"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Activities inside this City */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-secondary-text">
                          Activities in {stop.city?.name} ({stop.activities.length})
                        </h4>
                        <button 
                          onClick={() => openAddActivityModal(stop)}
                          className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Activity
                        </button>
                      </div>

                      {stop.activities.length > 0 ? (
                        <div className="space-y-2.5">
                          {stop.activities.map((activity) => (
                            <div 
                              key={activity.id}
                              className="p-4 rounded-2xl bg-background border border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-primary/40 transition-colors group/act"
                            >
                              <div className="flex items-center gap-3">
                                {/* Sequential Activity Order */}
                                <span className="w-6 h-6 rounded-lg bg-surface border border-border text-[11px] font-bold text-secondary-text flex items-center justify-center flex-shrink-0">
                                  {activity.order}
                                </span>
                                <div>
                                  <h5 className="font-bold text-primary-text text-sm">{activity.name}</h5>
                                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-secondary-text mt-0.5">
                                    <span className="flex items-center gap-1">
                                      <CalendarIcon className="w-3 h-3 text-secondary-text" />
                                      {activity.activityDate}
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3 text-secondary-text" />
                                      {activity.startTime} — {activity.endTime}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-4">
                                {activity.estimatedCost > 0 ? (
                                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                                    {activity.estimatedCost} {activity.currencyCode || getCurrencyForCity(stop.city)}
                                  </span>
                                ) : (
                                  <span className="text-xs font-medium text-secondary-text bg-gray-100 px-2.5 py-1 rounded-xl">
                                    Free
                                  </span>
                                )}

                                <button 
                                  onClick={() => handleDeleteActivity(stop.id, activity.id)}
                                  className="text-secondary-text hover:text-red-500 p-1.5 rounded-lg opacity-80 group-hover/act:opacity-100 transition-all cursor-pointer"
                                  title="Delete Activity"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div 
                          onClick={() => openAddActivityModal(stop)}
                          className="p-5 rounded-2xl border-2 border-dashed border-border/80 text-center text-xs text-secondary-text hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5"
                        >
                          <Plus className="w-4 h-4 text-primary" />
                          <span>+ Add your first activity in {stop.city?.name}</span>
                        </div>
                      )}
                    </div>

                  </div>
                ))}

                {/* The Full-length "+ Add Another City" Button that shifts down as cities are added */}
                <button 
                  onClick={openAddCityModal}
                  className="w-full py-5 rounded-3xl border-2 border-dashed border-border/80 bg-surface/50 text-secondary-text hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 font-semibold cursor-pointer shadow-sm group"
                >
                  <Plus className="w-5 h-5 transition-transform group-hover:scale-125" />
                  <span>+ Add Another City to Trip</span>
                </button>

              </div>
            )}

          </div>

        </div>

      </div>

      {/* --- CENTER MODAL: ADD / EDIT CITY (DYNAMICALLY FROM DB) --- */}
      {cityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-3xl border border-border shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-border flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-primary-text">
                    {editingStop ? 'Edit City Stop' : 'Add City to Trip'}
                  </h3>
                  <span className="text-xs text-secondary-text">
                    Sequential Stop #{editingStop ? editingStop.order : stops.length + 1}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setCityModalOpen(false)} 
                className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-secondary-text hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-primary-text mb-1.5">Search & Select Destination City</label>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
                  <input 
                    type="text" 
                    placeholder="Search city name or country..." 
                    value={citySearchQuery}
                    onChange={(e) => setCitySearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-xs outline-none focus:border-primary"
                  />
                </div>
                <select
                  value={selectedCityId}
                  onChange={(e) => setSelectedCityId(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm text-primary-text font-medium cursor-pointer"
                >
                  {filteredCities.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}, {c.country_name} ({getCurrencyForCity(c)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">Start Date</label>
                  <input 
                    type="date" 
                    value={cityStartDate}
                    onChange={(e) => setCityStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-xs text-primary-text font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">End Date</label>
                  <input 
                    type="date" 
                    value={cityEndDate}
                    onChange={(e) => setCityEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-xs text-primary-text font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary-text mb-1.5">Notes (Optional)</label>
                <textarea 
                  rows="2"
                  placeholder="e.g. Hotel reservation, key landmarks to cover..."
                  value={cityNotes}
                  onChange={(e) => setCityNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-xs text-primary-text resize-none"
                />
              </div>
            </div>

            <div className="p-4 border-t border-border bg-gray-50/50 flex justify-end gap-3">
              <Button variant="outline" className="rounded-xl text-xs px-4" onClick={() => setCityModalOpen(false)}>
                Cancel
              </Button>
              <Button className="rounded-xl text-xs px-5 shadow-soft" onClick={handleSaveCity} disabled={!selectedCityId}>
                {editingStop ? 'Save Changes' : 'Add City'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* --- CENTER MODAL: ADD ACTIVITY (DYNAMICALLY FROM DB) --- */}
      {activityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-3xl border border-border shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-border flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-accent text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-primary-text">Add Activity</h3>
                  <span className="text-xs text-secondary-text">
                    In {targetStop?.city?.name} • Sequential Order #{targetStop ? targetStop.activities.length + 1 : 1}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setActivityModalOpen(false)} 
                className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-secondary-text hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Dynamic Activities from DB for this City */}
              {cityActivities.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-secondary-text mb-1.5">
                    Popular Things to Do in {targetStop?.city?.name || 'this City'}:
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                    {cityActivities.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => handleSelectCuratedActivity(act)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer text-left ${
                          selectedActivityId === act.id 
                            ? 'bg-primary text-white border-primary' 
                            : 'bg-primary/5 text-primary border-primary/20 hover:bg-primary/10'
                        }`}
                      >
                        + {act.name} {act.estimated_cost ? `(${act.estimated_cost} ${act.currency_code || 'EUR'})` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-primary-text mb-1.5">Activity Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Guided Walking Tour, Food Tasting"
                  value={activityName}
                  onChange={(e) => {
                    setActivityName(e.target.value);
                    setSelectedActivityId('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-xs text-primary-text font-medium"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">Date</label>
                  <input 
                    type="date" 
                    value={activityDate}
                    onChange={(e) => setActivityDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">Start Time</label>
                  <input 
                    type="time" 
                    value={activityStartTime}
                    onChange={(e) => setActivityStartTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">End Time</label>
                  <input 
                    type="time" 
                    value={activityEndTime}
                    onChange={(e) => setActivityEndTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">Estimated Cost</label>
                  <div className="relative">
                    <DollarSign className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600" />
                    <input 
                      type="number" 
                      min="0"
                      step="any"
                      placeholder="0"
                      value={activityCost}
                      onChange={(e) => setActivityCost(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">Currency (Auto)</label>
                  <div className="relative">
                    <Coins className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text" />
                    <input 
                      type="text" 
                      value={activityCurrency}
                      onChange={(e) => setActivityCurrency(e.target.value.toUpperCase())}
                      maxLength={3}
                      className="w-full pl-8 pr-3 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium uppercase"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary-text mb-1.5">Notes (Optional)</label>
                <textarea 
                  rows="2"
                  placeholder="e.g. Meeting point, reservation confirmation, dress code..."
                  value={activityNotes}
                  onChange={(e) => setActivityNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text resize-none"
                />
              </div>
            </div>

            <div className="p-4 border-t border-border bg-gray-50/50 flex justify-end gap-3">
              <Button variant="outline" className="rounded-xl text-xs px-4" onClick={() => setActivityModalOpen(false)}>
                Cancel
              </Button>
              <Button className="rounded-xl text-xs px-5 shadow-soft" onClick={handleSaveActivity} disabled={!activityName.trim()}>
                Add Activity
              </Button>
            </div>
          </div>
        </div>
      )}

>>>>>>> d7ae9ff47d6a7e598d869fb9a0965262965bcd1c
    </AppLayout>
  );
}

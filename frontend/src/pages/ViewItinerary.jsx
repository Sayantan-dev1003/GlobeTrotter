import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { useNavigate, useParams } from 'react-router-dom';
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
  AlertCircle,
  ArrowRight,
  Check,
  TrendingUp,
  ChevronUp,
  ChevronDown,
  Share2,
  Globe,
  CheckCircle2,
  Copy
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

export default function ViewItinerary() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Dynamic Data States
  const [trip, setTrip] = useState({
    id: id || '',
    name: 'Loading Journey...',
    description: '',
    startDate: '',
    endDate: '',
    budgetLimit: 0,
    budgetCurrency: 'EUR'
  });

  const [viewMode, setViewMode] = useState('list');
  const [stops, setStops] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [cityActivities, setCityActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modal State for adding City / Stop (2-step flow)
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [cityModalStep, setCityModalStep] = useState(1); // 1: City Search & Grid, 2: Split View (Details & Form)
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
  const [activityCategory, setActivityCategory] = useState('ACTIVITY');
  const [activityNotes, setActivityNotes] = useState('');

  // Interactive Calendar State
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState('');

  // Modal State for Edit Trip
  const [editTripModalOpen, setEditTripModalOpen] = useState(false);
  const [editTripForm, setEditTripForm] = useState({ name: '', description: '', startDate: '', endDate: '' });
  const [isDeletingTrip, setIsDeletingTrip] = useState(false);

  // Collapse State for Stops
  const [collapsedStops, setCollapsedStops] = useState({});

  // Public Sharing State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareData, setShareData] = useState(null);
  const [isSharing, setIsSharing] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const handleShareTrip = async () => {
    setIsSharing(true);
    try {
      const res = await fetch(`/api/v1/trips/${id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok && data.data) {
        const fullUrl = `${window.location.origin}/share/${data.data.shareToken}`;
        setShareData({
          ...data.data,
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

  const toggleStopCollapse = (stopId) => {
    setCollapsedStops(prev => ({
      ...prev,
      [stopId]: !prev[stopId]
    }));
  };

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
                  description: tripData.description || '',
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
                    activityDate: (a.activityDate || a.date) ? (a.activityDate || a.date).slice(0, 10) : '',
                    category: a.category || a.type || 'ACTIVITY',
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
      } finally {
        setLoading(false);
      }
    };
    fetchData();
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
  const totalBudget = stops.reduce((acc, stop) =>
    acc + (stop.activities?.reduce((a, act) => a + (act.estimatedCost || 0), 0) || 0), 0) || 0;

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
  const openEditTripModal = () => {
    setEditTripForm({
      name: trip.name,
      description: trip.description,
      startDate: trip.startDate,
      endDate: trip.endDate
    });
    setEditTripModalOpen(true);
  };

  const handleSaveTrip = async () => {
    try {
      const res = await fetch(`/api/v1/trips/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editTripForm)
      });
      if (res.ok) {
        setTrip(prev => ({
          ...prev,
          name: editTripForm.name,
          description: editTripForm.description,
          startDate: editTripForm.startDate,
          endDate: editTripForm.endDate
        }));
        if (editTripForm.startDate && (!trip.startDate || editTripForm.startDate !== trip.startDate)) {
          setSelectedDate(editTripForm.startDate);
          setCurrentCalendarDate(new Date(editTripForm.startDate));
        }
      }
    } catch (e) {
      console.warn('Backend update trip error:', e);
    }
    setEditTripModalOpen(false);
  };

  const handleDeleteTrip = async () => {
    if (!window.confirm('Are you sure you want to delete this trip? This action cannot be undone.')) return;
    
    setIsDeletingTrip(true);
    try {
      const res = await fetch(`/api/v1/trips/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        navigate('/trips');
      }
    } catch (e) {
      console.warn('Backend delete trip error:', e);
    }
    setIsDeletingTrip(false);
  };

  const openAddCityModal = () => {
    setEditingStop(null);
    setCityModalStep(1);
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
    setCityModalStep(2);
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
    setActivityCategory('ACTIVITY');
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
    if (act.category) setActivityCategory(act.category.toUpperCase());
    else if (act.type) {
      const t = act.type.toUpperCase();
      if (t.includes('FOOD') || t.includes('MEAL') || t.includes('DINING')) setActivityCategory('MEAL');
      else if (t.includes('TRANSPORT') || t.includes('TRAVEL')) setActivityCategory('TRANSPORT');
      else if (t.includes('STAY') || t.includes('HOTEL')) setActivityCategory('STAY');
      else setActivityCategory('ACTIVITY');
    }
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
        category: activityCategory,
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
      category: activityCategory,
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

          <div className="flex flex-wrap items-center gap-3">
            <Button 
              onClick={handleShareTrip}
              disabled={isSharing}
              className="rounded-2xl px-5 py-3.5 h-auto text-sm font-semibold shadow-soft flex items-center gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-95 text-white"
            >
              <Share2 className="w-4 h-4" />
              {isSharing ? 'Publishing...' : 'Share to Public Itinerary'}
            </Button>
            <Button 
              variant="outline"
              onClick={openEditTripModal}
              className="w-11 h-11 rounded-2xl p-0 flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary/40 shadow-sm transition-colors"
              title="Edit Trip"
            >
              <Edit3 className="w-5 h-5" />
            </Button>
            <Button 
              variant="outline"
              onClick={handleDeleteTrip}
              disabled={isDeletingTrip}
              className="w-11 h-11 rounded-2xl p-0 flex items-center justify-center text-error hover:text-white hover:bg-error hover:border-error shadow-sm transition-colors"
              title="Delete Trip"
            >
              <Trash2 className="w-5 h-5" />
            </Button>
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
                        <button 
                          onClick={() => toggleStopCollapse(stop.id)}
                          className="p-2 rounded-xl text-secondary-text hover:text-primary hover:bg-primary/5 transition-colors cursor-pointer ml-2"
                          title={collapsedStops[stop.id] ? "Expand Activities" : "Collapse Activities"}
                        >
                          {collapsedStops[stop.id] ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    {/* Activities inside this City */}
                    {!collapsedStops[stop.id] && (
                      <div className="space-y-3 mt-6">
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
                            <span>Add your first activity in {stop.city?.name}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {/* The Full-length "+ Add Another City" Button that shifts down as cities are added */}
                <button 
                  onClick={openAddCityModal}
                  className="w-full py-5 rounded-3xl border-2 border-dashed border-border/80 bg-surface/50 text-secondary-text hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 font-semibold cursor-pointer shadow-sm group"
                >
                  <Plus className="w-5 h-5 transition-transform group-hover:scale-125" />
                  <span>Add Another City to Trip</span>
                </button>

              </div>
            )}

          </div>

        </div>

      </div>

      {/* --- CENTER MODAL: ADD / EDIT CITY (2-STEP FLOW) --- */}
      {cityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          
          {/* STEP 1: City Search & Photo Grid */}
          {cityModalStep === 1 ? (
            <div className="bg-surface rounded-3xl border border-border shadow-2xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              
              {/* Header */}
              <div className="p-6 border-b border-border flex items-center justify-between bg-gray-50/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-primary-text">Select a City to Add</h3>
                    <span className="text-xs text-secondary-text">
                      Step 1 of 2 • Sequential Stop #{editingStop ? editingStop.order : stops.length + 1}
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

              {/* Search Bar & Go Button */}
              <div className="p-6 pb-3 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-text" />
                    <input 
                      type="text" 
                      placeholder="Search city name or country..." 
                      value={citySearchQuery}
                      onChange={(e) => setCitySearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-xs text-primary-text font-medium shadow-sm"
                    />
                  </div>
                  <Button 
                    onClick={() => selectedCityId && setCityModalStep(2)} 
                    disabled={!selectedCityId}
                    className="px-6 py-3 rounded-2xl text-xs font-semibold shadow-soft flex items-center gap-1.5 h-auto flex-shrink-0"
                  >
                    <span>Go</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <p className="text-xs text-secondary-text font-medium">
                  Select a city below and click <span className="text-primary font-bold">Go</span> to schedule dates:
                </p>
              </div>

              {/* City Photo Cards Grid */}
              <div className="px-6 pb-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[380px] overflow-y-auto pr-1">
                  {filteredCities.map((c) => {
                    const isSelected = selectedCityId === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedCityId(c.id)}
                        onDoubleClick={() => {
                          setSelectedCityId(c.id);
                          setCityModalStep(2);
                        }}
                        className={`h-36 rounded-2xl overflow-hidden relative cursor-pointer group border-2 transition-all ${
                          isSelected 
                            ? 'border-primary ring-4 ring-primary/20 shadow-md scale-[1.02]' 
                            : 'border-border/60 hover:border-primary/40 hover:shadow-sm'
                        }`}
                      >
                        <img 
                          src={c.image_url || `https://source.unsplash.com/400x400/?${encodeURIComponent(c.name)}`} 
                          alt={c.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-3 text-white">
                          <span className="font-bold text-sm line-clamp-1">{c.name}</span>
                          <span className="text-[11px] text-white/80 line-clamp-1">{c.country_name}</span>
                          <div className="flex gap-2 mt-1 items-center">
                            {c.cost_index && (
                              <span className="flex items-center gap-0.5 text-[10px] font-medium text-white/90 bg-black/40 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/10" title="Cost Index">
                                <DollarSign className="w-3 h-3 text-emerald-400" />
                                {Number(c.cost_index).toFixed(1)}
                              </span>
                            )}
                            {c.popularity_score && (
                              <span className="flex items-center gap-0.5 text-[10px] font-medium text-white/90 bg-black/40 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/10" title="Popularity Score">
                                <TrendingUp className="w-3 h-3 text-rose-400" />
                                {Number(c.popularity_score).toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shadow-md">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-border bg-gray-50/50 flex items-center justify-between">
                <span className="text-xs text-secondary-text">
                  {selectedCityId ? `Selected: ${availableCities.find(c => c.id === selectedCityId)?.name}` : 'Select a destination'}
                </span>
                <div className="flex items-center gap-2.5">
                  <Button variant="outline" className="rounded-xl text-xs px-4" onClick={() => setCityModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    className="rounded-xl text-xs px-5 shadow-soft flex items-center gap-1"
                    onClick={() => selectedCityId && setCityModalStep(2)}
                    disabled={!selectedCityId}
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

            </div>
          ) : (
            /* STEP 2: Split View (Left 50% City Showcase, Right 50% Date/Notes Form) */
            <div className="bg-surface rounded-3xl border border-border shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200">
              
              {/* LEFT HALF: Full Image with City Details Over Image */}
              {(() => {
                const selectedCity = availableCities.find(c => c.id === selectedCityId) || availableCities[0];
                return (
                  <div className="md:w-1/2 relative min-h-[260px] md:min-h-[480px] flex flex-col justify-between p-6 md:p-8 text-white overflow-hidden bg-gray-900">
                    <img 
                      src={selectedCity?.image_url || `https://source.unsplash.com/600x800/?${encodeURIComponent(selectedCity?.name || 'travel')}`} 
                      alt={selectedCity?.name} 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/30" />

                    {/* Top Stop Badge */}
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-bold text-white shadow-sm">
                        <MapPin className="w-3 h-3" />
                        Stop #{editingStop ? editingStop.order : stops.length + 1}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/80 backdrop-blur-md text-xs font-semibold text-white">
                        {getCurrencyForCity(selectedCity)} Currency
                      </span>
                    </div>

                    {/* Bottom Details Over Image */}
                    <div className="relative z-10 space-y-2">
                      <span className="text-xs uppercase tracking-wider text-white/70 font-semibold">
                        Destination Spotlight
                      </span>
                      <h3 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
                        {selectedCity?.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 text-white/90 text-sm font-medium">
                          <MapPin className="w-4 h-4 text-accent" />
                          <span>{selectedCity?.country_name}</span>
                        </div>
                        <div className="flex gap-2 items-center">
                          {selectedCity?.cost_index && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-white/90 bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm border border-white/10" title="Cost Index">
                              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                              {Number(selectedCity.cost_index).toFixed(1)}
                            </span>
                          )}
                          {selectedCity?.popularity_score && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-white/90 bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm border border-white/10" title="Popularity Score">
                              <TrendingUp className="w-3.5 h-3.5 text-rose-400" />
                              {Number(selectedCity.popularity_score).toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                      {selectedCity?.description && (
                        <p className="text-xs text-white/80 leading-relaxed line-clamp-3 pt-1">
                          {selectedCity.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* RIGHT HALF: Schedule & Notes Form */}
              <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between space-y-6 bg-surface">
                
                <div className="space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-border/80">
                    <div>
                      <h4 className="text-xl font-bold text-primary-text">
                        {editingStop ? 'Edit Stop Details' : 'Schedule This Stop'}
                      </h4>
                      <p className="text-xs text-secondary-text mt-0.5">
                        Set your dates and travel notes for this destination.
                      </p>
                    </div>
                    <button 
                      onClick={() => setCityModalOpen(false)} 
                      className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-secondary-text hover:text-primary cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Form Inputs */}
                  <div className="space-y-4">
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
                      <label className="block text-xs font-semibold text-primary-text mb-1.5">Stop Notes & Details (Optional)</label>
                      <textarea 
                        rows="4"
                        placeholder="e.g. Hotel check-in info, flight reference, key neighborhoods or sights to explore..."
                        value={cityNotes}
                        onChange={(e) => setCityNotes(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-xs text-primary-text resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 border-t border-border/80 flex items-center justify-between gap-3">
                  <Button 
                    variant="outline" 
                    className="rounded-xl text-xs px-4 flex items-center gap-1.5" 
                    onClick={() => setCityModalStep(1)}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change City</span>
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl text-xs px-3.5" onClick={() => setCityModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button className="rounded-xl text-xs px-5 shadow-soft" onClick={handleSaveCity}>
                      {editingStop ? 'Save Changes' : 'Add City to Trip'}
                    </Button>
                  </div>
                </div>

              </div>

            </div>
          )}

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

              <div>
                <label className="block text-xs font-semibold text-primary-text mb-1.5">Category *</label>
                <select
                  value={activityCategory}
                  onChange={(e) => setActivityCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-xs text-primary-text font-medium cursor-pointer"
                >
                  <option value="ACTIVITY">🎯 Activity & Sightseeing</option>
                  <option value="MEAL">🍽️ Food & Dining (Meals)</option>
                  <option value="TRANSPORT">🚆 Transport & Travel</option>
                  <option value="STAY">🏨 Stay & Accommodation</option>
                  <option value="OTHER">🛍️ Shopping & Other</option>
                </select>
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

      {/* EDIT TRIP MODAL */}
      {editTripModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface rounded-3xl border border-border shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-border/80">
              <h3 className="text-xl font-bold text-primary-text">Edit Trip</h3>
              <button onClick={() => setEditTripModalOpen(false)} className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-secondary-text hover:text-primary transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-primary-text mb-1.5">Trip Name</label>
                <input 
                  type="text" 
                  value={editTripForm.name}
                  onChange={(e) => setEditTripForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary-text mb-1.5">Description</label>
                <textarea 
                  rows="3"
                  value={editTripForm.description}
                  onChange={(e) => setEditTripForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">Start Date</label>
                  <input 
                    type="date" 
                    value={editTripForm.startDate}
                    onChange={(e) => setEditTripForm(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-primary-text mb-1.5">End Date</label>
                  <input 
                    type="date" 
                    value={editTripForm.endDate}
                    onChange={(e) => setEditTripForm(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-border focus:border-primary outline-none text-xs text-primary-text font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border bg-gray-50/50 flex justify-end gap-3">
              <Button variant="outline" className="rounded-xl text-xs px-4" onClick={() => setEditTripModalOpen(false)}>
                Cancel
              </Button>
              <Button className="rounded-xl text-xs px-5 shadow-soft" onClick={handleSaveTrip} disabled={!editTripForm.name.trim() || !editTripForm.startDate || !editTripForm.endDate}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}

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
              Your itinerary for <strong className="text-primary-text">{trip.name}</strong> is now live in <strong>Public Itineraries</strong>. Anyone with this link can view and copy it.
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

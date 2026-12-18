import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine, Legend
} from 'recharts';
import { 
  Wallet, TrendingDown, TrendingUp, AlertTriangle, ChevronDown, 
  Calendar, MapPin, Check, Search, Sparkles, DollarSign, ArrowRight,
  PlaneTakeoff, Layers, Compass, PieChart as PieIcon, BarChart3, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_CONFIG = {
  activities: { label: 'Activities & Sightseeing', icon: '🎯', color: '#6366F1' },
  meals: { label: 'Food & Dining', icon: '🍽️', color: '#F59E0B' },
  transport: { label: 'Transport & Travel', icon: '🚆', color: '#3B82F6' },
  stay: { label: 'Stay & Accommodation', icon: '🏨', color: '#10B981' },
  other: { label: 'Shopping & Other', icon: '🛍️', color: '#EC4899' },
};

export default function Budget() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [budgetData, setBudgetData] = useState(null);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingBudget, setLoadingBudget] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch all trips on mount
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await fetch('/api/v1/trips', { credentials: 'include' });
        const data = await res.json();
        if (res.ok && data.data && data.data.length > 0) {
          setTrips(data.data);
          setSelectedTripId(data.data[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch trips for budget view', err);
      } finally {
        setLoadingTrips(false);
      }
    };
    fetchTrips();
  }, []);

  // Fetch budget data when selected trip changes
  useEffect(() => {
    if (!selectedTripId) return;
    const fetchBudget = async () => {
      setLoadingBudget(true);
      try {
        const res = await fetch(`/api/v1/trips/${selectedTripId}/budget`, { credentials: 'include' });
        const data = await res.json();
        if (res.ok && data.data) {
          setBudgetData(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch budget details', err);
      } finally {
        setLoadingBudget(false);
      }
    };
    fetchBudget();
  }, [selectedTripId]);

  const selectedTrip = trips.find(t => t.id === selectedTripId) || trips[0];

  const filteredTrips = trips.filter(t => 
    t.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loadingTrips) {
    return (
      <AppLayout title="Budget & Cost Breakdown">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-secondary-text font-medium text-sm">Loading your trip finances...</p>
        </div>
      </AppLayout>
    );
  }

  if (trips.length === 0) {
    return (
      <AppLayout title="Budget & Cost Breakdown" subtitle="Track and analyze your travel expenses.">
        <div className="p-10 max-w-2xl mx-auto text-center mt-12 bg-surface rounded-3xl border border-border shadow-sm">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-5 text-primary">
            <Wallet className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-primary-text">No Trips Found</h2>
          <p className="text-secondary-text mt-2 text-sm max-w-md mx-auto">
            You don't have any trips yet. Create a trip and plan activities to visualize your budget and day-wise spending!
          </p>
          <button 
            onClick={() => navigate('/trips/create')}
            className="mt-6 px-6 py-3 rounded-2xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-soft"
          >
            Create Your First Trip
          </button>
        </div>
      </AppLayout>
    );
  }

  // Format data for category breakdown
  const pieData = budgetData ? Object.entries(budgetData.categoryBreakdown)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({ 
      key,
      name: CATEGORY_CONFIG[key]?.label || key.toUpperCase(), 
      icon: CATEGORY_CONFIG[key]?.icon || '📌',
      value,
      color: CATEGORY_CONFIG[key]?.color || '#8884d8'
    })) : [];

  const actualSpent = budgetData?.totalEstimatedCost || 0;
  const expectedBudget = budgetData?.budgetLimit || 0;
  const currency = budgetData?.currencyCode || selectedTrip?.budgetCurrency || 'EUR';
  const budgetRatio = expectedBudget > 0 ? (actualSpent / expectedBudget) * 100 : 0;
  const isOverBudget = actualSpent > expectedBudget && expectedBudget > 0;
  const remainingBudget = expectedBudget > 0 ? expectedBudget - actualSpent : 0;
  const overBudgetDays = budgetData?.dailyBreakdown?.filter(d => d.overBudget) || [];

  return (
    <AppLayout 
      title="Budget & Cost Breakdown"
      subtitle="Compare your planned budget against actual activity and trip spending."
    >
      <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full pb-24 lg:pb-8 space-y-8">
        {budgetData?.hasUnconvertedAmounts && (
          <section
            role="status"
            className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-amber-950"
          >
            <h3 className="text-sm font-bold">Some expenses use other currencies</h3>
            <p className="mt-1 text-xs leading-5">
              The headline total and budget comparison include only {budgetData.currencyCode}.
              Other amounts are shown separately; no exchange rate has been assumed.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {budgetData.unconvertedCurrencies.map((item) => (
                <span
                  key={item.currencyCode}
                  className="rounded-lg border border-amber-200 bg-white/80 px-3 py-1.5 text-xs font-semibold"
                >
                  {item.totalEstimatedCost.toLocaleString()} {item.currencyCode}
                </span>
              ))}
            </div>
          </section>
        )}
        
        {/* ─── ENHANCED CUSTOM TRIP SELECTOR ─── */}
        <div className="relative" ref={dropdownRef}>
          <div 
            onClick={() => setIsDropdownOpen(prev => !prev)}
            className="bg-surface p-4 sm:p-5 rounded-3xl border border-border/80 shadow-sm hover:border-primary/50 transition-all cursor-pointer group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              {/* Trip Photo Thumbnail */}
              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border border-border/60 relative">
                <img 
                  src={selectedTrip?.coverPhotoUrl || selectedTrip?.cover_photo_url || `https://source.unsplash.com/200x200/?travel,${encodeURIComponent(selectedTrip?.name || 'trip')}`} 
                  alt={selectedTrip?.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=200&q=80';
                  }}
                />
              </div>

              {/* Trip Details */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-text">Current Trip</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="text-xs text-primary font-semibold">Live Budget</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-primary-text group-hover:text-primary transition-colors flex items-center gap-2">
                  {selectedTrip?.name}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-secondary-text font-medium mt-1">
                  {selectedTrip?.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-secondary-text" />
                      {new Date(selectedTrip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      {selectedTrip.endDate && ` — ${new Date(selectedTrip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
                    </span>
                  )}
                  {selectedTrip?.stopCount != null && (
                    <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-lg text-secondary-text">
                      <MapPin className="w-3 h-3" />
                      {selectedTrip.stopCount} {selectedTrip.stopCount === 1 ? 'City' : 'Cities'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Switch Trip Button */}
            <div className="flex items-center gap-2.5 self-end sm:self-auto bg-gray-50 border border-border/80 group-hover:bg-primary/5 group-hover:border-primary/30 px-4 py-2.5 rounded-2xl transition-all">
              <span className="text-xs font-bold text-primary-text group-hover:text-primary">Switch Trip</span>
              <ChevronDown className={`w-4 h-4 text-secondary-text group-hover:text-primary transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </div>
          </div>

          {/* Dropdown Menu of All Trips */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-3 bg-surface rounded-3xl border border-border shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-96 flex flex-col">
              <div className="p-3.5 border-b border-border bg-gray-50/70 flex items-center gap-2">
                <Search className="w-4 h-4 text-secondary-text ml-1" />
                <input 
                  type="text" 
                  placeholder="Search among your trips..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-xs text-primary-text outline-none w-full placeholder:text-secondary-text font-medium"
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <div className="overflow-y-auto p-2 space-y-1.5 flex-1">
                {filteredTrips.map((trip) => {
                  const isCurrent = trip.id === selectedTripId;
                  return (
                    <div 
                      key={trip.id}
                      onClick={() => {
                        setSelectedTripId(trip.id);
                        setIsDropdownOpen(false);
                        setSearchQuery('');
                      }}
                      className={`p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        isCurrent 
                          ? 'bg-primary/10 border border-primary/30' 
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0">
                          <img 
                            src={trip.coverPhotoUrl || trip.cover_photo_url || `https://source.unsplash.com/150x150/?travel,${encodeURIComponent(trip.name)}`} 
                            alt={trip.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=150&q=80';
                            }}
                          />
                        </div>
                        <div>
                          <h4 className={`text-sm font-bold ${isCurrent ? 'text-primary' : 'text-primary-text'}`}>
                            {trip.name}
                          </h4>
                          <div className="flex items-center gap-2 text-[11px] text-secondary-text mt-0.5">
                            {trip.startDate && (
                              <span>
                                {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                            )}
                            <span>•</span>
                            <span>{trip.budgetLimit ? `${Number(trip.budgetLimit).toLocaleString()} ${trip.budgetCurrency || 'EUR'} Limit` : 'No Budget Limit'}</span>
                          </div>
                        </div>
                      </div>

                      {isCurrent && (
                        <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {loadingBudget ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-secondary-text font-medium text-xs">Computing day-wise expense calculations...</p>
          </div>
        ) : budgetData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* ─── 4-METRIC OVERVIEW SUMMARY CARDS ─── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              {/* Expected Budget */}
              <div className="bg-surface p-5 rounded-3xl border border-border/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-secondary-text uppercase tracking-wider">Expected Budget</span>
                    <div className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-primary-text mt-3">
                    {expectedBudget > 0 ? `${expectedBudget.toLocaleString()} ${currency}` : 'Not Set'}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                  <span className="text-secondary-text">Planned Trip Limit</span>
                  <span className="font-semibold text-primary">{budgetData.tripDays || 1} Days</span>
                </div>
              </div>

              {/* Actual Spent */}
              <div className={`bg-surface p-5 rounded-3xl border shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow ${isOverBudget ? 'border-red-300 bg-red-50/10' : 'border-border/80'}`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-secondary-text uppercase tracking-wider">Actual Spent</span>
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${isOverBudget ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      <DollarSign className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className={`text-2xl sm:text-3xl font-extrabold mt-3 ${isOverBudget ? 'text-red-600' : 'text-primary-text'}`}>
                    {actualSpent.toLocaleString()} {currency}
                  </h3>
                </div>
                
                <div className="mt-4 pt-3 border-t border-border/50">
                  {expectedBudget > 0 ? (
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-secondary-text mb-1">
                        <span>{budgetRatio.toFixed(1)}% Used</span>
                        <span>{isOverBudget ? 'Over Budget' : 'Within Budget'}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : budgetRatio > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${Math.min(budgetRatio, 100)}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-secondary-text">From scheduled activities</span>
                  )}
                </div>
              </div>

              {/* Remaining / Variance */}
              <div className="bg-surface p-5 rounded-3xl border border-border/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-secondary-text uppercase tracking-wider">Remaining Balance</span>
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${isOverBudget ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {isOverBudget ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>
                  </div>
                  <h3 className={`text-2xl sm:text-3xl font-extrabold mt-3 ${expectedBudget === 0 ? 'text-secondary-text' : isOverBudget ? 'text-red-600' : 'text-emerald-600'}`}>
                    {expectedBudget > 0 ? (
                      isOverBudget 
                        ? `-${(actualSpent - expectedBudget).toLocaleString()} ${currency}`
                        : `+${remainingBudget.toLocaleString()} ${currency}`
                    ) : '—'}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                  <span className="text-secondary-text">Budget Status</span>
                  <span className={`font-bold px-2 py-0.5 rounded-md ${
                    expectedBudget === 0 ? 'bg-gray-100 text-secondary-text' : isOverBudget ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {expectedBudget === 0 ? 'No Limit Set' : isOverBudget ? 'Exceeded' : 'Under Limit'}
                  </span>
                </div>
              </div>

              {/* Avg Per Day */}
              <div className="bg-surface p-5 rounded-3xl border border-border/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-secondary-text uppercase tracking-wider">Daily Average</span>
                    <div className="w-7 h-7 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-primary-text mt-3">
                    {budgetData.averageCostPerDay.toLocaleString()} {currency}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                  <span className="text-secondary-text">Per day pace</span>
                  <span className="font-semibold text-blue-600">Across {budgetData.tripDays || 1} days</span>
                </div>
              </div>

            </div>

            {/* ─── CHARTS & DETAILED BREAKDOWN SECTION ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Category Breakdown (5 Cols) */}
              <div className="lg:col-span-5 bg-surface p-6 rounded-3xl border border-border/80 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <PieIcon className="w-5 h-5 text-primary" />
                      <h3 className="text-base font-bold text-primary-text">Cost by Category</h3>
                    </div>
                    <span className="text-xs text-secondary-text font-medium">{pieData.length} active categories</span>
                  </div>

                  {pieData.length > 0 ? (
                    <div>
                      <div className="h-56 relative flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={80}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <RechartsTooltip 
                              formatter={(value) => [`${value.toLocaleString()} ${currency}`, 'Spent']}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-[11px] font-bold text-secondary-text uppercase">Total</span>
                          <span className="text-sm font-extrabold text-primary-text">{actualSpent.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Category List with Progress Bars */}
                      <div className="space-y-3 mt-4 pt-4 border-t border-border/60">
                        {Object.entries(budgetData.categoryBreakdown).map(([catKey, amount]) => {
                          const config = CATEGORY_CONFIG[catKey] || { label: catKey, icon: '📌', color: '#6366F1' };
                          const pct = actualSpent > 0 ? (amount / actualSpent) * 100 : 0;
                          return (
                            <div key={catKey} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-primary-text flex items-center gap-1.5">
                                  <span>{config.icon}</span>
                                  <span>{config.label}</span>
                                </span>
                                <span className="font-bold text-primary-text">
                                  {amount.toLocaleString()} {currency} <span className="text-secondary-text font-normal">({pct.toFixed(0)}%)</span>
                                </span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{ width: `${pct}%`, backgroundColor: config.color }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-border/80 rounded-2xl">
                      <AlertCircle className="w-8 h-8 text-secondary-text/40 mb-2" />
                      <p className="text-xs font-semibold text-primary-text">No category expenses yet</p>
                      <p className="text-[11px] text-secondary-text mt-1 max-w-xs">
                        Add activities with estimated costs to see category breakdown.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Daily Spending Timeline (7 Cols) */}
              <div className="lg:col-span-7 bg-surface p-6 rounded-3xl border border-border/80 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-primary" />
                      <h3 className="text-base font-bold text-primary-text">Day-Wise Spending Breakdown</h3>
                    </div>
                    {budgetData.dailyBreakdown?.[0]?.budgetLimit && (
                      <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span>Daily Limit: {budgetData.dailyBreakdown[0].budgetLimit.toLocaleString()} {currency}</span>
                      </div>
                    )}
                  </div>

                  {budgetData.dailyBreakdown && budgetData.dailyBreakdown.length > 0 ? (
                    <div>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={budgetData.dailyBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                            <XAxis 
                              dataKey="date" 
                              tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#6B7280', fontSize: 11 }}
                              dy={8}
                            />
                            <YAxis 
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#6B7280', fontSize: 11 }}
                            />
                            <RechartsTooltip 
                              formatter={(value) => [`${value.toLocaleString()} ${currency}`, 'Spent']}
                              labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                              contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #E5E7EB', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                            />
                            <Bar dataKey="estimatedCost" radius={[6, 6, 0, 0]}>
                              {budgetData.dailyBreakdown.map((entry, index) => (
                                <Cell 
                                  key={`cell-${index}`} 
                                  fill={entry.overBudget ? '#EF4444' : entry.estimatedCost > 0 ? '#10B981' : '#E5E7EB'} 
                                />
                              ))}
                            </Bar>
                            {budgetData.dailyBreakdown[0]?.budgetLimit && (
                              <ReferenceLine 
                                y={budgetData.dailyBreakdown[0].budgetLimit} 
                                stroke="#F59E0B" 
                                strokeDasharray="4 4"
                                strokeWidth={2}
                              />
                            )}
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Day list summary */}
                      <div className="mt-4 pt-4 border-t border-border/60 grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {budgetData.dailyBreakdown.slice(0, 8).map((day) => (
                          <div 
                            key={day.date}
                            className={`p-2.5 rounded-xl border text-center transition-all ${
                              day.overBudget 
                                ? 'bg-red-50/80 border-red-200' 
                                : day.estimatedCost > 0 
                                ? 'bg-emerald-50/50 border-emerald-200' 
                                : 'bg-gray-50/50 border-border/40'
                            }`}
                          >
                            <span className="text-[10px] font-bold text-secondary-text uppercase block">
                              {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                            <span className={`text-xs font-bold mt-0.5 block ${day.overBudget ? 'text-red-600' : 'text-primary-text'}`}>
                              {day.estimatedCost > 0 ? `${day.estimatedCost.toLocaleString()} ${currency}` : 'Free'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-border/80 rounded-2xl">
                      <AlertCircle className="w-8 h-8 text-secondary-text/40 mb-2" />
                      <p className="text-xs font-semibold text-primary-text">No daily spending logged</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ─── OVERBUDGET DAYS ALERT SECTION ─── */}
            {overBudgetDays.length > 0 && (
              <div className="bg-red-50/90 border-2 border-red-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 flex-shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-red-900">Overbudget Days Alert ({overBudgetDays.length})</h3>
                    <p className="text-xs text-red-700">The following days exceeded your daily planned budget limit of {budgetData.dailyBreakdown[0]?.budgetLimit?.toLocaleString()} {currency}.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {overBudgetDays.map((day, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white p-4 rounded-2xl border border-red-100 shadow-xs">
                      <div>
                        <span className="text-sm font-bold text-red-950 block">
                          {new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </span>
                        <span className="text-[11px] text-secondary-text">
                          Daily Allowance: {day.budgetLimit.toLocaleString()} {currency}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-red-600 block">
                          {day.estimatedCost.toLocaleString()} {currency}
                        </span>
                        <span className="text-[11px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-md">
                          +{(day.estimatedCost - day.budgetLimit).toLocaleString()} {currency} over
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </AppLayout>
  );
}

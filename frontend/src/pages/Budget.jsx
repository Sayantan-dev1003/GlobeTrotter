import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine, Legend
} from 'recharts';
import { Wallet, TrendingDown, TrendingUp, AlertTriangle, ChevronDown } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Budget() {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [budgetData, setBudgetData] = useState(null);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingBudget, setLoadingBudget] = useState(false);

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
        if (res.ok) {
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

  if (loadingTrips) {
    return (
      <AppLayout title="Budget Dashboard">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (trips.length === 0) {
    return (
      <AppLayout title="Budget Dashboard">
        <div className="p-8 max-w-4xl mx-auto text-center mt-12 bg-surface rounded-3xl border border-border">
          <Wallet className="w-16 h-16 text-primary/40 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-primary-text">No Trips Found</h2>
          <p className="text-secondary-text mt-2">Create a trip and log expenses to view your budget dashboard.</p>
        </div>
      </AppLayout>
    );
  }

  // Format data for charts
  const pieData = budgetData ? Object.entries(budgetData.categoryBreakdown)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({ name: key.toUpperCase(), value })) : [];

  const actualSpent = budgetData?.totalEstimatedCost || 0;
  const expectedBudget = budgetData?.budgetLimit || 0;
  const budgetRatio = expectedBudget > 0 ? (actualSpent / expectedBudget) * 100 : 0;
  const isOverBudget = actualSpent > expectedBudget && expectedBudget > 0;
  const overBudgetDays = budgetData?.dailyBreakdown?.filter(d => d.overBudget) || [];

  return (
    <AppLayout 
      title="Budget & Cost Breakdown"
      subtitle="Compare your expected budget against actual spending."
    >
      <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full pb-24 lg:pb-8 space-y-8">
        
        {/* Trip Selector */}
        <div className="bg-surface p-4 rounded-3xl border border-border flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-secondary-text font-medium mb-1">Select Trip</p>
              <div className="relative">
                <select 
                  className="appearance-none bg-transparent text-primary-text font-bold text-lg pr-8 cursor-pointer outline-none"
                  value={selectedTripId}
                  onChange={(e) => setSelectedTripId(e.target.value)}
                >
                  {trips.map(trip => (
                    <option key={trip.id} value={trip.id}>{trip.name}</option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-secondary-text absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {loadingBudget ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : budgetData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Expected Budget */}
              <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-text">Expected Budget</p>
                  <h3 className="text-3xl font-bold text-primary-text mt-2">
                    {expectedBudget > 0 ? `${expectedBudget.toLocaleString()} ${budgetData.currencyCode}` : 'Not Set'}
                  </h3>
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600 bg-emerald-50 w-fit px-2.5 py-1 rounded-lg">
                  <TrendingDown className="w-3.5 h-3.5" /> Planned Limit
                </div>
              </div>

              {/* Actual Spent */}
              <div className={`bg-surface p-6 rounded-3xl border shadow-sm flex flex-col justify-between ${isOverBudget ? 'border-red-200' : 'border-border'}`}>
                <div>
                  <p className="text-sm font-medium text-secondary-text">Actual Spent</p>
                  <h3 className={`text-3xl font-bold mt-2 ${isOverBudget ? 'text-red-600' : 'text-primary-text'}`}>
                    {actualSpent.toLocaleString()} {budgetData.currencyCode}
                  </h3>
                </div>
                {expectedBudget > 0 && (
                  <div className="mt-4 w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${isOverBudget ? 'bg-red-500' : 'bg-primary'}`}
                      style={{ width: `${Math.min(budgetRatio, 100)}%` }}
                    />
                  </div>
                )}
                {isOverBudget && (
                  <p className="text-xs text-red-600 font-semibold mt-2 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Exceeded by {(actualSpent - expectedBudget).toLocaleString()} {budgetData.currencyCode}
                  </p>
                )}
              </div>

              {/* Avg Per Day */}
              <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-text">Average Cost Per Day</p>
                  <h3 className="text-3xl font-bold text-primary-text mt-2">
                    {budgetData.averageCostPerDay.toLocaleString()} {budgetData.currencyCode}
                  </h3>
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-blue-600 bg-blue-50 w-fit px-2.5 py-1 rounded-lg">
                  <TrendingUp className="w-3.5 h-3.5" /> Daily Pace
                </div>
              </div>

            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Category Breakdown */}
              <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm">
                <h3 className="text-lg font-bold text-primary-text mb-6">Cost by Category</h3>
                {pieData.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip formatter={(value) => `${value.toLocaleString()} ${budgetData.currencyCode}`} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-secondary-text text-sm border-2 border-dashed border-border rounded-xl">
                    No expense data available for breakdown.
                  </div>
                )}
              </div>

              {/* Daily Breakdown */}
              <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm">
                <h3 className="text-lg font-bold text-primary-text mb-6">Daily Spending</h3>
                {budgetData.dailyBreakdown && budgetData.dailyBreakdown.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={budgetData.dailyBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6B7280', fontSize: 12 }}
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6B7280', fontSize: 12 }}
                          dx={-10}
                        />
                        <RechartsTooltip 
                          formatter={(value) => [`${value.toLocaleString()} ${budgetData.currencyCode}`, 'Spent']}
                          labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        />
                        <Bar dataKey="estimatedCost" radius={[4, 4, 0, 0]}>
                          {budgetData.dailyBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.overBudget ? '#EF4444' : '#10B981'} />
                          ))}
                        </Bar>
                        {budgetData.dailyBreakdown[0]?.budgetLimit && (
                          <ReferenceLine y={budgetData.dailyBreakdown[0].budgetLimit} stroke="#F59E0B" strokeDasharray="3 3" />
                        )}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-secondary-text text-sm border-2 border-dashed border-border rounded-xl">
                    No daily spending data to display.
                  </div>
                )}
              </div>
            </div>

            {/* Overbudget Alerts */}
            {overBudgetDays.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-3xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-red-900">Overbudget Days Alert</h3>
                </div>
                <div className="space-y-3">
                  {overBudgetDays.map((day, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white/60 p-4 rounded-xl border border-red-100">
                      <span className="font-semibold text-red-900">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                      </span>
                      <div className="text-right">
                        <p className="text-sm font-bold text-red-600">Spent: {day.estimatedCost.toLocaleString()} {budgetData.currencyCode}</p>
                        <p className="text-xs text-red-800 mt-0.5">Limit: {day.budgetLimit.toLocaleString()} {budgetData.currencyCode}</p>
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

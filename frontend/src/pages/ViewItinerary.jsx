import React, { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar as CalendarIcon, MapPin, DollarSign, Clock, List, Calendar, ArrowLeft } from 'lucide-react';

export default function ViewItinerary() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'calendar'

  // Mock data for the view
  const trip = {
    name: 'European Explorations',
    startDate: '2026-09-01',
    endDate: '2026-09-25',
    totalBudget: 4500,
    days: [
      {
        date: 'Sep 1, 2026',
        city: 'Paris, France',
        activities: [
          { time: '10:00 AM', title: 'Arrival at CDG Airport', cost: 0, type: 'travel' },
          { time: '02:00 PM', title: 'Check-in at Hotel Lutetia', cost: 350, type: 'hotel' },
          { time: '05:00 PM', title: 'Eiffel Tower Visit', cost: 30, type: 'activity' },
        ]
      },
      {
        date: 'Sep 2, 2026',
        city: 'Paris, France',
        activities: [
          { time: '09:00 AM', title: 'Louvre Museum Tour', cost: 20, type: 'activity' },
          { time: '01:00 PM', title: 'Lunch at Cafe de Flore', cost: 45, type: 'food' },
          { time: '04:00 PM', title: 'Seine River Cruise', cost: 25, type: 'activity' },
        ]
      },
      {
        date: 'Sep 5, 2026',
        city: 'Rome, Italy',
        activities: [
          { time: '08:00 AM', title: 'Flight to Rome', cost: 120, type: 'travel' },
          { time: '01:00 PM', title: 'Colosseum Guided Tour', cost: 40, type: 'activity' },
        ]
      }
    ]
  };

  return (
    <AppLayout 
      title="Trip Itinerary" 
      subtitle="Review the full schedule and timeline for your journey."
    >
      <div className="p-4 lg:p-8 max-w-4xl mx-auto w-full pb-24">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div>
            <Button variant="ghost" className="mb-4 pl-0 text-secondary-text hover:text-primary-text" onClick={() => navigate('/trips')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Trips
            </Button>
            <h2 className="text-4xl font-bold text-primary-text mb-2">{trip.name}</h2>
            <div className="flex items-center gap-4 text-secondary-text font-medium">
              <div className="flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4" />
                {trip.startDate} - {trip.endDate}
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-border" />
              <div className="flex items-center gap-1.5 text-green-600">
                <DollarSign className="w-4 h-4" />
                Est. Budget: ${trip.totalBudget}
              </div>
            </div>
          </div>
          
          <div className="flex bg-surface border border-border p-1 rounded-xl">
            <Button 
              variant={viewMode === 'list' ? 'default' : 'ghost'} 
              className={`rounded-lg px-4 ${viewMode === 'list' ? 'shadow-sm' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4 mr-2" />
              List
            </Button>
            <Button 
              variant={viewMode === 'calendar' ? 'default' : 'ghost'} 
              className={`rounded-lg px-4 ${viewMode === 'calendar' ? 'shadow-sm' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Calendar
            </Button>
          </div>
        </div>

        {/* Timeline (List View) */}
        {viewMode === 'list' && (
          <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-border before:via-border before:to-transparent">
            {trip.days.map((day, dayIdx) => (
              <div key={dayIdx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                
                {/* Timeline dot */}
                <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 absolute left-0 md:left-1/2 -translate-x-1/2">
                  <MapPin className="w-4 h-4" />
                </div>
                
                {/* Content */}
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] ml-auto md:ml-0 md:group-even:pr-10 md:group-odd:pl-10">
                  <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm hover:shadow-md transition-shadow">
                    <div className="mb-4 pb-4 border-b border-border flex justify-between items-end">
                      <div>
                        <span className="text-primary font-bold text-sm tracking-wider uppercase">{day.date}</span>
                        <h4 className="text-xl font-bold text-primary-text mt-1">{day.city}</h4>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {day.activities.map((activity, actIdx) => (
                        <div key={actIdx} className="flex gap-4">
                          <div className="text-sm font-semibold text-secondary-text w-16 pt-0.5 shrink-0">
                            {activity.time}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-semibold text-primary-text">{activity.title}</h5>
                            {activity.cost > 0 && (
                              <p className="text-sm text-green-600 font-medium flex items-center mt-1">
                                <DollarSign className="w-3 h-3 mr-0.5" />
                                {activity.cost}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Calendar View Placeholder */}
        {viewMode === 'calendar' && (
          <div className="bg-surface rounded-3xl border border-dashed border-border p-12 text-center">
            <Calendar className="w-16 h-16 text-border mx-auto mb-4" />
            <h3 className="text-xl font-bold text-primary-text mb-2">Calendar View</h3>
            <p className="text-secondary-text">A visual calendar grid will be displayed here.</p>
          </div>
        )}

      </div>
    </AppLayout>
  );
}

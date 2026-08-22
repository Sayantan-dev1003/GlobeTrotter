import React, { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Calendar, DollarSign, GripVertical, Sparkles, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function BuildItinerary() {
  const { id } = useParams(); // trip id
  const navigate = useNavigate();

  const [sections, setSections] = useState([
    { id: 1, title: 'Flight & Hotel Check-in', type: 'travel', dateRange: 'Day 1 - Day 2', budget: '450', notes: 'Check in at hotel by 2:00 PM. Airport transfer arranged.' },
    { id: 2, title: 'City Walking Tour & Historic Sites', type: 'activity', dateRange: 'Day 3', budget: '120', notes: 'Guided tour covering the main historic square, local cafe lunch, and museum passes.' }
  ]);

  const addSection = () => {
    const newId = sections.length > 0 ? Math.max(...sections.map(s => s.id)) + 1 : 1;
    setSections([
      ...sections,
      { id: newId, title: '', type: 'activity', dateRange: '', budget: '', notes: '' }
    ]);
  };

  const removeSection = (idToRemove) => {
    setSections(sections.filter(s => s.id !== idToRemove));
  };

  const updateSection = (idToUpdate, field, value) => {
    setSections(sections.map(s => s.id === idToUpdate ? { ...s, [field]: value } : s));
  };

  const handleSave = () => {
    // Navigate to view itinerary
    navigate(`/trips/${id || '1'}`);
  };

  return (
    <AppLayout 
      title="Build Itinerary" 
      subtitle="Add day-by-day stops, activities, budgets, and travel plans."
    >
      <div className="p-4 lg:p-8 max-w-4xl mx-auto w-full pb-24 lg:pb-12 space-y-8">
        
        {/* Back Link & Actions Bar */}
        <div className="flex items-center justify-between">
          <button 
            onClick={() => navigate('/trips')} 
            className="inline-flex items-center gap-2 text-sm font-medium text-secondary-text hover:text-primary transition-colors group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Back to My Trips
          </button>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              className="rounded-2xl px-5 py-2.5 h-auto text-sm font-semibold"
              onClick={() => navigate('/trips')}
            >
              Cancel
            </Button>
            <Button 
              className="rounded-2xl px-6 py-2.5 h-auto text-sm font-semibold shadow-soft flex items-center gap-2"
              onClick={handleSave}
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Itinerary
            </Button>
          </div>
        </div>

        {/* Section Cards */}
        <div className="space-y-5">
          {sections.map((section, index) => (
            <div 
              key={section.id} 
              className="bg-surface border border-border/80 rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-md transition-all group flex flex-col md:flex-row gap-5 relative"
            >
              {/* Drag Handle & Section Index */}
              <div className="hidden md:flex flex-col items-center justify-start pt-1 text-secondary-text/40 group-hover:text-primary/70 transition-colors">
                <GripVertical className="w-5 h-5 cursor-grab active:cursor-grabbing mb-2" />
                <span className="w-7 h-7 rounded-xl bg-primary/5 text-primary text-xs font-bold flex items-center justify-center border border-primary/10">
                  {index + 1}
                </span>
              </div>

              {/* Form Content */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <input 
                      type="text" 
                      placeholder={`Section ${index + 1} Title (e.g., Hotel Check-in, Louvre Museum Tour)`} 
                      value={section.title}
                      onChange={(e) => updateSection(section.id, 'title', e.target.value)}
                      className="w-full text-xl font-bold bg-transparent border-none p-0 focus:ring-0 outline-none text-primary-text placeholder:text-secondary-text/40"
                    />
                  </div>
                  {sections.length > 1 && (
                    <button 
                      type="button"
                      className="w-9 h-9 rounded-xl text-secondary-text hover:text-red-500 hover:bg-red-50 transition-colors flex items-center justify-center cursor-pointer flex-shrink-0"
                      onClick={() => removeSection(section.id)}
                      title="Remove section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-secondary-text mb-1.5">Date Range / Days</label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none" />
                      <input 
                        type="text" 
                        placeholder="e.g. Day 1 - Day 2 or Aug 12" 
                        value={section.dateRange}
                        onChange={(e) => updateSection(section.id, 'dateRange', e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm text-primary-text transition-all shadow-sm font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-secondary-text mb-1.5">Estimated Budget</label>
                    <div className="relative">
                      <DollarSign className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 pointer-events-none" />
                      <input 
                        type="text" 
                        placeholder="e.g. 250" 
                        value={section.budget}
                        onChange={(e) => updateSection(section.id, 'budget', e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm text-primary-text transition-all shadow-sm font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-secondary-text mb-1.5">Notes & Details</label>
                  <textarea 
                    rows="2"
                    placeholder="All necessary information (transport details, hotel bookings, reservation codes, opening hours...)" 
                    value={section.notes}
                    onChange={(e) => updateSection(section.id, 'notes', e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-surface border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm text-primary-text transition-all shadow-sm resize-none placeholder:text-secondary-text/50"
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Add Another Section Button */}
          <button 
            type="button" 
            className="w-full py-6 rounded-3xl border-2 border-dashed border-border/80 text-secondary-text hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 font-semibold cursor-pointer shadow-sm group"
            onClick={addSection}
          >
            <Plus className="w-5 h-5 transition-transform group-hover:scale-125" />
            <span>Add Another Section</span>
          </button>
        </div>

      </div>
    </AppLayout>
  );
}

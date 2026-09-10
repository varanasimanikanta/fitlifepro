import React, { useState, useEffect } from 'react';
import {
  Clock,
  Bell,
  BellOff,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
} from 'lucide-react';
import { api } from '../api.ts';
import { ScheduleItem } from '../types.ts';

export const ScheduleView: React.FC = () => {
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemTime, setNewItemTime] = useState('14:00');
  const [newItemCategory, setNewItemCategory] = useState<'meal' | 'workout' | 'water' | 'sleep' | 'supplement'>('water');
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      const data = await api.getSchedule();
      if (Array.isArray(data)) {
        setItems([...data].sort((a, b) => (a.time || '').localeCompare(b.time || '')));
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error('Failed to load schedule:', err);
    }
  };

  const handleToggleReminder = async (id: string) => {
    const updated = (items || []).map(item =>
      item.id === id ? { ...item, reminderEnabled: !item.reminderEnabled } : item
    );
    setItems(updated);
    await api.updateSchedule(updated);
    const toggled = updated.find(i => i.id === id);
    if (toggled?.reminderEnabled) {
      setNotificationToast(`🔔 Reminder armed for "${toggled.title || toggled.activity}" at ${toggled.time}!`);
      setTimeout(() => setNotificationToast(null), 3500);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle) return;
    const newItem: ScheduleItem = {
      id: 'sch_' + Date.now().toString(36),
      time: newItemTime,
      title: newItemTitle,
      activity: newItemTitle,
      category: newItemCategory,
      reminderEnabled: true,
    };
    const updated = [...items, newItem].sort((a, b) => a.time.localeCompare(b.time));
    setItems(updated);
    await api.updateSchedule(updated);
    setNewItemTitle('');
  };

  const handleDeleteItem = async (id: string) => {
    const updated = items.filter(i => i.id !== id);
    setItems(updated);
    await api.updateSchedule(updated);
  };

  const categoryColors = {
    meal: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    workout: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    water: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    sleep: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    supplement: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Toast alert */}
      {notificationToast && (
        <div className="fixed top-20 right-6 z-50 p-4 bg-emerald-500 text-black font-bold text-xs rounded-xl shadow-2xl animate-bounce flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notificationToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Circadian Timing
            </span>
            <span className="text-xs text-neutral-400">Chronobiological Fitness Protocols</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Daily Fitness Schedule & Reminders
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Timeline List (8 Cols) */}
        <div className="lg:col-span-8 bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-emerald-400" />
            Synchronized Daily Timeline ({items.length} Events)
          </h3>

          <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-neutral-800">
            {(items || []).map(item => (
              <div
                key={item.id}
                className="relative flex items-center justify-between p-3.5 bg-neutral-950/70 border border-neutral-800/80 rounded-xl hover:bg-neutral-950 transition-colors"
              >
                {/* Timeline node */}
                <span className="absolute -left-6 top-5 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-neutral-950" />

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-white bg-neutral-900 px-2 py-1 rounded border border-neutral-800">
                    {item.time}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-white">{item.title || item.activity}</h4>
                    <span
                      className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                        categoryColors[item.category]
                      }`}
                    >
                      {item.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleReminder(item.id)}
                    className={`p-2 rounded-lg transition-colors text-xs flex items-center gap-1.5 ${
                      item.reminderEnabled
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-neutral-900 text-neutral-500 border border-neutral-800'
                    }`}
                    title="Toggle Notification"
                  >
                    {item.reminderEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">
                      {item.reminderEnabled ? 'Active' : 'Muted'}
                    </span>
                  </button>

                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-2 text-neutral-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Event Form (4 Cols) */}
        <div className="lg:col-span-4 bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 h-fit space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-400" />
            Add Custom Reminder Event
          </h3>

          <form onSubmit={handleAddItem} className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-neutral-300 mb-1">Event Title</label>
              <input
                type="text"
                value={newItemTitle}
                onChange={e => setNewItemTitle(e.target.value)}
                placeholder="e.g. Creatine + Electrolytes, Pre-Workout Meal..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-neutral-300 mb-1">Scheduled Time</label>
              <input
                type="time"
                value={newItemTime}
                onChange={e => setNewItemTime(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-neutral-300 mb-1">Category</label>
              <select
                value={newItemCategory}
                onChange={e => setNewItemCategory(e.target.value as any)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="meal">Meal / Nutrition</option>
                <option value="workout">Workout / Training</option>
                <option value="water">Water / Hydration</option>
                <option value="supplement">Supplement</option>
                <option value="sleep">Sleep / Wind Down</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-colors shadow-md shadow-emerald-500/20"
            >
              Add to Schedule
            </button>
          </form>

          <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 text-[11px] text-neutral-400">
            <p>
              💡 Consistent nutrient timing around your workout window maximizes muscle protein synthesis and minimizes cortisol spikes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

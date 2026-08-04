import { Layout } from "@/components/layout";
import { useState } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Check, Flame, Trophy } from "lucide-react";
import { format, subDays, isSameDay } from "date-fns";

const HABITS = [
  { id: "workout", label: "Workout Done", desc: "Follow the plan" },
  { id: "creatine", label: "Creatine 5g", desc: "Consistency is key" },
  { id: "water", label: "3L Water", desc: "Hydration for recovery" },
  { id: "protein", label: "130g+ Protein", desc: "Building blocks" },
  { id: "sleep", label: "8h+ Sleep", desc: "Where the growth happens" },
  { id: "stretch", label: "Mobility", desc: "Injury prevention" }
];

export default function Habits() {
  const [logs, setLogs] = useLocalStorage<Record<string, Record<string, boolean>>>("shape-habits", {});
  
  const todayDate = new Date();
  const todayKey = todayDate.toISOString().split('T')[0];
  
  const todayLogs = logs[todayKey] || {};
  
  // Calculate completion rate
  const completedToday = HABITS.filter(h => todayLogs[h.id]).length;
  const completionRate = Math.round((completedToday / HABITS.length) * 100);

  const toggleHabit = (habitId: string) => {
    setLogs(prev => ({
      ...prev,
      [todayKey]: {
        ...prev[todayKey],
        [habitId]: !todayLogs[habitId]
      }
    }));
  };

  // Generate last 7 days for overview
  const past7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(todayDate, 6 - i);
    return {
      date: d,
      key: d.toISOString().split('T')[0],
      label: format(d, "EEE")[0] // First letter of day
    };
  });

  // Calculate streaks
  const getStreak = (habitId: string) => {
    let streak = 0;
    const now = new Date();
    // Check backwards from today
    for (let i = 0; i < 30; i++) {
      const d = subDays(now, i);
      const k = d.toISOString().split('T')[0];
      if (logs[k]?.[habitId]) {
        streak++;
      } else {
        // If it's today and not checked, don't break streak yet, just don't count it.
        // If it's yesterday and not checked, break streak.
        if (i !== 0) break;
      }
    }
    return streak;
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8 pb-24">
        
        <header className="pt-4 md:pt-0">
          <h1 className="text-2xl font-bold font-display uppercase tracking-tight text-white mb-2">
            Daily <span className="text-primary">Discipline</span>
          </h1>
          <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3 py-1">
            Motivation gets you started. Habit keeps you going.
          </p>
        </header>

        {/* Completion Dashboard */}
        <div className="bg-card border border-white/5 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-24 bg-primary/5 blur-[80px] rounded-full pointer-events-none" />
          
          <div className="flex items-center justify-between relative z-10">
            <div>
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Today's Execution</h2>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-white">{completionRate}%</span>
                <span className="text-sm text-primary uppercase font-bold tracking-wider">Complete</span>
              </div>
            </div>
            
            {completionRate === 100 ? (
              <div className="bg-primary/20 text-primary p-4 rounded-full border border-primary/30">
                <Trophy size={32} />
              </div>
            ) : (
              <div className="relative w-16 h-16">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="45" 
                    fill="none" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth="10" 
                    strokeDasharray={283}
                    strokeDashoffset={283 - (completionRate / 100) * 283}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* Habits Checklist */}
        <div className="space-y-3">
          {HABITS.map(habit => {
            const isDone = !!todayLogs[habit.id];
            const streak = getStreak(habit.id);
            
            return (
              <div 
                key={habit.id}
                onClick={() => toggleHabit(habit.id)}
                className={`group cursor-pointer p-4 rounded-xl border transition-all duration-300 flex items-center gap-4 ${
                  isDone 
                    ? "bg-primary/5 border-primary/30" 
                    : "bg-card border-white/5 hover:border-white/10"
                }`}
              >
                <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${
                  isDone ? "bg-primary border-primary text-primary-foreground" : "border-white/20 bg-black/20 text-transparent"
                }`}>
                  <Check size={14} strokeWidth={3} />
                </div>
                
                <div className="flex-1">
                  <h3 className={`font-bold font-display tracking-wide ${isDone ? 'text-white' : 'text-foreground'}`}>
                    {habit.label}
                  </h3>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">{habit.desc}</p>
                </div>

                {streak > 0 && (
                  <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded bg-black/40 ${isDone ? 'text-primary' : 'text-muted-foreground'}`}>
                    <Flame size={12} className={isDone ? "text-primary" : ""} /> {streak}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Weekly Grid */}
        <div className="bg-card border border-white/5 rounded-2xl p-6 overflow-x-auto">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-6">Last 7 Days</h2>
          
          <div className="min-w-[300px]">
            <div className="flex justify-end gap-2 mb-2">
              {past7Days.map(day => (
                <div key={day.key} className="w-8 text-center text-[10px] font-bold text-muted-foreground uppercase">
                  {day.label}
                </div>
              ))}
            </div>
            
            <div className="space-y-2">
              {HABITS.map(habit => (
                <div key={habit.id} className="flex items-center justify-between">
                  <div className="text-xs font-bold text-white uppercase tracking-wider max-w-[100px] truncate">{habit.label}</div>
                  <div className="flex gap-2">
                    {past7Days.map(day => {
                      const done = logs[day.key]?.[habit.id];
                      return (
                        <div 
                          key={`${day.key}-${habit.id}`} 
                          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                            done 
                              ? "bg-primary shadow-[0_0_8px_rgba(212,175,55,0.3)]" 
                              : "bg-black/40 border border-white/5"
                          }`}
                        >
                          {done && <Check size={12} className="text-primary-foreground" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}

import { Layout } from "@/components/layout";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, X, Trophy } from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";

type Exercise = {
  name: string;
  sets: number;
  reps: string;
  rest: number;
};

type WorkoutDay = {
  id: string;
  name: string;
  focus: string;
  exercises: Exercise[];
};

const WORKOUTS: Record<number, WorkoutDay | null> = {
  0: null, // Sunday
  1: {
    id: "monday",
    name: "Monday",
    focus: "Push (Chest, Shoulders, Triceps)",
    exercises: [
      { name: "Bench Press", sets: 4, reps: "8-10", rest: 90 },
      { name: "Incline Dumbbell Press", sets: 3, reps: "10-12", rest: 75 },
      { name: "Cable Fly", sets: 3, reps: "12-15", rest: 60 },
      { name: "Overhead Press", sets: 4, reps: "8-10", rest: 90 },
      { name: "Lateral Raise", sets: 3, reps: "15-20", rest: 45 },
      { name: "Tricep Pushdown", sets: 3, reps: "12-15", rest: 60 },
      { name: "Skull Crushers", sets: 3, reps: "10-12", rest: 75 },
    ]
  },
  2: {
    id: "tuesday",
    name: "Tuesday",
    focus: "Pull (Back, Biceps)",
    exercises: [
      { name: "Deadlift", sets: 4, reps: "5-6", rest: 120 },
      { name: "Pull-ups", sets: 4, reps: "6-10", rest: 90 },
      { name: "Bent-Over Row", sets: 4, reps: "8-10", rest: 90 },
      { name: "Cable Row", sets: 3, reps: "12-15", rest: 60 },
      { name: "Face Pull", sets: 3, reps: "15-20", rest: 45 },
      { name: "Barbell Curl", sets: 3, reps: "10-12", rest: 75 },
      { name: "Hammer Curl", sets: 3, reps: "12-15", rest: 60 },
    ]
  },
  3: {
    id: "wednesday",
    name: "Wednesday",
    focus: "Legs Strength + Explosive",
    exercises: [
      { name: "Back Squat", sets: 4, reps: "6-8", rest: 120 },
      { name: "Romanian Deadlift", sets: 4, reps: "8-10", rest: 90 },
      { name: "Leg Press", sets: 3, reps: "10-12", rest: 75 },
      { name: "Box Jumps", sets: 4, reps: "5 exp", rest: 90 },
      { name: "Broad Jumps", sets: 3, reps: "5", rest: 90 },
      { name: "Walking Lunges", sets: 3, reps: "10/leg", rest: 60 },
      { name: "Calf Raises", sets: 4, reps: "15-20", rest: 45 },
    ]
  },
  4: {
    id: "thursday",
    name: "Thursday",
    focus: "Upper",
    exercises: [
      { name: "Push Press", sets: 4, reps: "6-8", rest: 90 },
      { name: "Weighted Pull-ups", sets: 4, reps: "5-8", rest: 90 },
      { name: "Dumbbell Row", sets: 3, reps: "10-12", rest: 75 },
      { name: "Incline Fly", sets: 3, reps: "12-15", rest: 60 },
      { name: "Cable Lateral Raise", sets: 3, reps: "15-20", rest: 45 },
      { name: "EZ Bar Curl", sets: 3, reps: "10-12", rest: 75 },
      { name: "Overhead Tricep Extension", sets: 3, reps: "12-15", rest: 60 },
    ]
  },
  5: {
    id: "friday",
    name: "Friday",
    focus: "Lower",
    exercises: [
      { name: "Front Squat", sets: 4, reps: "6-8", rest: 120 },
      { name: "Leg Curl", sets: 4, reps: "10-12", rest: 75 },
      { name: "Hip Thrust", sets: 4, reps: "10-12", rest: 90 },
      { name: "Step-ups", sets: 3, reps: "10/leg", rest: 60 },
      { name: "Jump Squats", sets: 4, reps: "8", rest: 75 },
      { name: "Nordic Curl", sets: 3, reps: "5-8", rest: 90 },
      { name: "Tibialis Raises", sets: 3, reps: "20", rest: 30 },
    ]
  },
  6: {
    id: "saturday",
    name: "Saturday",
    focus: "Shoulders + Arms + Core",
    exercises: [
      { name: "Arnold Press", sets: 4, reps: "10-12", rest: 75 },
      { name: "Lateral Raise ss Front Raise", sets: 3, reps: "15 ea", rest: 45 },
      { name: "Cable Curl", sets: 3, reps: "12-15", rest: 60 },
      { name: "Preacher Curl", sets: 3, reps: "10-12", rest: 75 },
      { name: "Close-Grip Bench", sets: 3, reps: "10-12", rest: 75 },
      { name: "Dips", sets: 3, reps: "10-15", rest: 60 },
      { name: "Plank", sets: 3, reps: "60s", rest: 30 },
      { name: "Ab Wheel", sets: 3, reps: "10-15", rest: 45 },
    ]
  }
};

const DAYS = [
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" }
];

type SetLog = {
  weight: string;
  completed: boolean;
};

type WorkoutLog = {
  exercises: Record<string, SetLog[]>;
  completed: boolean;
};

export default function Workout() {
  const currentDay = new Date().getDay();
  const initialTab = currentDay === 0 ? 1 : currentDay;
  const [activeTab, setActiveTab] = useState(initialTab);
  
  // Format: YYYY-MM-DD
  const todayKey = new Date().toISOString().split('T')[0];
  const [logs, setLogs] = useLocalStorage<Record<string, WorkoutLog>>("shape-workout-logs", {});
  
  // Active rest timer state
  const [restTimer, setRestTimer] = useState<{ active: boolean; remaining: number; initial: number } | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (restTimer?.active && restTimer.remaining > 0) {
      interval = setInterval(() => {
        setRestTimer(prev => prev ? { ...prev, remaining: prev.remaining - 1 } : null);
      }, 1000);
    } else if (restTimer?.remaining === 0) {
      // Auto close or leave at 0? Let's auto close after 2s or user dismisses
      const t = setTimeout(() => setRestTimer(null), 2000);
      return () => clearTimeout(t);
    }
    return () => clearInterval(interval);
  }, [restTimer?.active, restTimer?.remaining]);

  const activeWorkout = WORKOUTS[activeTab];
  
  const currentLogKey = `${todayKey}-${activeTab}`;
  const currentLog = logs[currentLogKey] || { exercises: {}, completed: false };

  const updateSet = (exerciseName: string, setIndex: number, data: Partial<SetLog>) => {
    const exerciseLogs = currentLog.exercises[exerciseName] || Array(10).fill({ weight: "", completed: false });
    const newExerciseLogs = [...exerciseLogs];
    newExerciseLogs[setIndex] = { ...newExerciseLogs[setIndex], ...data };
    
    setLogs({
      ...logs,
      [currentLogKey]: {
        ...currentLog,
        exercises: {
          ...currentLog.exercises,
          [exerciseName]: newExerciseLogs
        }
      }
    });
  };

  const handleCompleteSet = (exerciseName: string, setIndex: number, restSeconds: number, currentlyCompleted: boolean) => {
    updateSet(exerciseName, setIndex, { completed: !currentlyCompleted });
    
    // Auto start rest timer if we are completing it (not un-completing)
    if (!currentlyCompleted) {
      setRestTimer({ active: true, remaining: restSeconds, initial: restSeconds });
    }
  };

  const completeWorkout = () => {
    setLogs({
      ...logs,
      [currentLogKey]: {
        ...currentLog,
        completed: true
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Layout>
      {/* Rest Timer Overlay */}
      <AnimatePresence>
        {restTimer?.active && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed bottom-[80px] md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm glass rounded-2xl p-4 flex items-center gap-4 border-primary/20"
          >
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="45" 
                  fill="none" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth="8" 
                  strokeDasharray={283}
                  strokeDashoffset={283 - (restTimer.remaining / restTimer.initial) * 283}
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              <div className="absolute font-display font-bold text-sm">
                {restTimer.remaining}
              </div>
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Rest</h4>
              <p className="text-xs text-muted-foreground">Breathe. Prepare for next set.</p>
            </div>
            <button 
              onClick={() => setRestTimer(null)}
              className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
            >
              <X size={16} className="text-muted-foreground" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-3xl mx-auto space-y-6 pt-4 pb-12">
        <div className="px-4 md:px-8">
          <h1 className="text-2xl font-bold font-display uppercase tracking-tight text-white mb-6">
            Training <span className="text-primary">Plan</span>
          </h1>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {DAYS.map(day => (
              <button
                key={day.id}
                onClick={() => setActiveTab(day.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold tracking-wider transition-all duration-300 ${
                  activeTab === day.id 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-card text-muted-foreground border border-white/5 hover:bg-white/5"
                }`}
              >
                {day.label}
              </button>
            ))}
          </div>
        </div>

        {activeWorkout ? (
          <motion.div 
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 md:px-8 space-y-6"
          >
            <div className="py-4 border-b border-white/5">
              <h2 className="text-xl font-display font-bold text-white mb-1">{activeWorkout.name}</h2>
              <p className="text-primary text-sm font-medium tracking-wide uppercase">{activeWorkout.focus}</p>
            </div>

            {currentLog.completed && (
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-center gap-4">
                <div className="bg-primary text-primary-foreground p-3 rounded-full">
                  <Trophy size={24} />
                </div>
                <div>
                  <h3 className="text-primary font-bold tracking-wider uppercase text-sm">Workout Complete</h3>
                  <p className="text-xs text-muted-foreground">Great job. Rest up for tomorrow.</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {activeWorkout.exercises.map((exercise, i) => {
                const exerciseLog = currentLog.exercises[exercise.name] || Array(exercise.sets).fill({ weight: "", completed: false });
                
                return (
                  <div key={i} className="bg-card border border-white/5 rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-white text-lg leading-tight">{exercise.name}</h3>
                      </div>
                      <div className="flex gap-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        <span className="flex items-center gap-1"><span className="text-primary">{exercise.sets}</span> Sets</span>
                        <span className="flex items-center gap-1"><span className="text-white">{exercise.reps}</span> Reps</span>
                        <span className="flex items-center gap-1"><Clock size={12} className="text-primary" /> {exercise.rest}s</span>
                      </div>
                    </div>
                    
                    <div className="p-2 space-y-1">
                      {Array.from({ length: exercise.sets }).map((_, setIdx) => {
                        const setLog = exerciseLog[setIdx] || { weight: "", completed: false };
                        const isDone = setLog.completed;
                        
                        return (
                          <div key={setIdx} className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${isDone ? 'bg-white/5 opacity-50' : 'bg-transparent'}`}>
                            <div className="w-6 h-6 flex items-center justify-center rounded-full bg-black/40 text-xs font-bold text-muted-foreground">
                              {setIdx + 1}
                            </div>
                            <div className="flex-1 flex items-center gap-2">
                              <input 
                                type="number" 
                                placeholder="kg" 
                                value={setLog.weight || ""}
                                onChange={(e) => updateSet(exercise.name, setIdx, { weight: e.target.value })}
                                disabled={isDone}
                                className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 w-20 text-sm font-semibold text-white focus:outline-none focus:border-primary transition-colors disabled:opacity-50"
                              />
                              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">kg</span>
                            </div>
                            <button
                              onClick={() => handleCompleteSet(exercise.name, setIdx, exercise.rest, isDone)}
                              className={`flex items-center justify-center h-10 px-4 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
                                isDone 
                                  ? "bg-primary/20 text-primary border border-primary/20" 
                                  : "bg-white/5 text-white hover:bg-white/10 border border-white/10"
                              }`}
                            >
                              {isDone ? <Check size={16} className="mr-1" /> : "Done"}
                              {isDone ? "Done" : ""}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {!currentLog.completed && (
              <div className="pt-4 pb-8">
                <button
                  onClick={completeWorkout}
                  className="w-full py-4 bg-primary text-primary-foreground font-bold font-display uppercase tracking-widest text-lg rounded-2xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                >
                  <Trophy size={20} /> Complete Workout
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="p-8 text-center text-muted-foreground">
            No workout data for this day.
          </div>
        )}
      </div>
    </Layout>
  );
}

import { useEffect, useState } from "react";
import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { ArrowRight, Target, Activity, Flame } from "lucide-react";
import { Link } from "wouter";

const QUOTES = [
  "Discipline is doing what you hate to do, but doing it like you love it.",
  "There is no magic pill. There is only the grind.",
  "Your body is a reflection of your lifestyle.",
  "The hard days are the best because that's when champions are made.",
  "Don't stop when you're tired. Stop when you're done.",
  "Pain is temporary. Quitting lasts forever.",
  "Make your future self proud.",
  "Excuses don't burn calories.",
  "Fall in love with the process, and the results will come.",
  "Wake up with determination. Go to bed with satisfaction."
];

export default function Dashboard() {
  const [quote, setQuote] = useState("");
  const calcTimeLeft = () => {
    const targetDate = new Date("2026-12-25T00:00:00").getTime();
    const distance = targetDate - new Date().getTime();
    if (distance <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(distance / (1000 * 60 * 60 * 24)),
      hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((distance % (1000 * 60)) / 1000)
    };
  };

  const [timeLeft, setTimeLeft] = useState(calcTimeLeft);

  useEffect(() => {
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    const interval = setInterval(() => setTimeLeft(calcTimeLeft()), 1000);
    return () => clearInterval(interval);
  }, []);

  const today = new Date().getDay();
  const workouts = [
    "Rest Day",
    "Push (Chest, Shoulders, Triceps)",
    "Pull (Back, Biceps)",
    "Legs Strength + Explosive",
    "Upper",
    "Lower",
    "Shoulders + Arms + Core"
  ];
  const todayWorkout = workouts[today];

  // We'll read weight from local storage if available, default 56
  const [weightLogs] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('shape-measurements');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.length > 0) return parsed;
      }
    }
    return [{ weight: 56 }];
  });
  
  const currentWeight = weightLogs[weightLogs.length - 1].weight;
  const startWeight = 56;
  const goalWeight = 65;
  const progressPercent = Math.min(100, Math.max(0, ((currentWeight - startWeight) / (goalWeight - startWeight)) * 100));

  return (
    <Layout>
      <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
        
        <header className="pt-4 md:pt-0">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-bold font-display uppercase tracking-tight text-white mb-2"
          >
            Projeto <span className="text-primary">Shape</span> Dezembro
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground italic text-sm md:text-base border-l-2 border-primary pl-3 py-1"
          >
            "{quote}"
          </motion.p>
        </header>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-4 gap-2 md:gap-4 p-4 md:p-6 rounded-2xl bg-gradient-to-br from-card to-card/50 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-32 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="col-span-4 mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase flex items-center gap-2">
              <Target size={16} className="text-primary" /> Target: Dec 25, 2026
            </h2>
          </div>
          
          {[
            { label: 'Days', value: timeLeft.days },
            { label: 'Hours', value: timeLeft.hours },
            { label: 'Mins', value: timeLeft.minutes },
            { label: 'Secs', value: timeLeft.seconds }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center justify-center p-3 md:p-4 rounded-xl bg-black/40 border border-white/5">
              <span className="text-2xl md:text-4xl font-display font-bold text-white mb-1 tracking-tighter">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest">{item.label}</span>
            </div>
          ))}
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-2xl bg-card border border-white/5"
          >
            <div className="flex justify-between items-end mb-6">
              <div>
                <h3 className="text-sm text-muted-foreground uppercase tracking-wider mb-1">Current Weight</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold font-display text-white">{currentWeight}</span>
                  <span className="text-primary font-medium">kg</span>
                </div>
              </div>
              <div className="text-right">
                <h3 className="text-sm text-muted-foreground uppercase tracking-wider mb-1">Goal</h3>
                <div className="flex items-baseline gap-1 justify-end">
                  <span className="text-2xl font-bold font-display text-white/70">{goalWeight}</span>
                  <span className="text-muted-foreground">kg</span>
                </div>
              </div>
            </div>
            
            <div className="relative h-3 bg-black rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ delay: 0.6, duration: 1, ease: "easeOut" }}
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary/50 to-primary rounded-full relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:1rem_1rem] animate-[progress_1s_linear_infinite]" />
              </motion.div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>{startWeight} kg</span>
              <span>{Math.round(progressPercent)}%</span>
              <span>{goalWeight} kg</span>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="p-6 rounded-2xl bg-card border border-white/5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Flame className="text-primary" size={20} />
                <h3 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">Today's Protocol</h3>
              </div>
              <p className="text-2xl font-display font-bold text-white mb-2">{todayWorkout}</p>
              {today === 0 ? (
                <p className="text-muted-foreground text-sm">Recover, stretch, and hydrate. Muscle grows when you rest.</p>
              ) : (
                <p className="text-muted-foreground text-sm">Fuel up, get in the zone, and execute.</p>
              )}
            </div>
            
            <Link 
              href="/workout" 
              className="mt-6 flex items-center justify-between w-full p-4 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
            >
              <span>{today === 0 ? "View Schedule" : "Start Workout"}</span>
              <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>

      </div>
    </Layout>
  );
}

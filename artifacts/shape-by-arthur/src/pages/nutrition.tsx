import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { Info, CheckCircle2 } from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";

type Meal = {
  id: string;
  name: string;
  time: string;
  items: string[];
  macros: { p: number; c: number; f: number };
  notes?: string;
};

const MEAL_PLAN: Meal[] = [
  {
    id: "breakfast",
    name: "Breakfast",
    time: "07:30",
    items: [
      "Oatmeal with banana and honey",
      "Scrambled eggs (soft)",
      "Chamomile tea"
    ],
    macros: { p: 20, c: 55, f: 12 },
    notes: "Easy on the stomach. Drink tea warm, not hot."
  },
  {
    id: "pre-workout",
    name: "Pre-Workout",
    time: "10:00",
    items: [
      "Sweet potato with olive oil",
      "1 Banana",
      "Whey protein (Lactose-free)"
    ],
    macros: { p: 25, c: 45, f: 5 },
    notes: "Lactose-free whey prevents bloating."
  },
  {
    id: "lunch",
    name: "Lunch",
    time: "13:30",
    items: [
      "Grilled chicken breast (150g)",
      "White rice (150g)",
      "Boiled vegetables (Carrots, broccoli)",
      "Olive oil drizzle"
    ],
    macros: { p: 40, c: 45, f: 10 },
    notes: "White rice digests easier than brown. No spicy seasoning."
  },
  {
    id: "snack",
    name: "Afternoon Snack",
    time: "16:30",
    items: [
      "Greek yogurt (low fat)",
      "Oat biscuits",
      "Papaya"
    ],
    macros: { p: 15, c: 35, f: 4 },
    notes: "Papaya has enzymes that aid digestion."
  },
  {
    id: "dinner",
    name: "Dinner",
    time: "19:30",
    items: [
      "Grilled salmon or turkey (150g)",
      "Mashed potato",
      "Steamed zucchini"
    ],
    macros: { p: 35, c: 40, f: 15 },
    notes: "Chew slowly. Light and easily digestible."
  },
  {
    id: "before-bed",
    name: "Before Bed",
    time: "22:00",
    items: [
      "Casein protein OR cottage cheese",
      "1 tbsp Honey"
    ],
    macros: { p: 25, c: 15, f: 2 },
    notes: "Slow digesting protein for overnight recovery."
  }
];

export default function Nutrition() {
  const todayKey = new Date().toISOString().split('T')[0];
  const [loggedMeals, setLoggedMeals] = useLocalStorage<Record<string, Record<string, boolean>>>("shape-nutrition-logs", {});
  
  const currentLogs = loggedMeals[todayKey] || {};

  const toggleMeal = (mealId: string) => {
    setLoggedMeals(prev => ({
      ...prev,
      [todayKey]: {
        ...prev[todayKey],
        [mealId]: !currentLogs[mealId]
      }
    }));
  };

  const totalMacros = MEAL_PLAN.reduce(
    (acc, meal) => {
      if (currentLogs[meal.id]) {
        acc.p += meal.macros.p;
        acc.c += meal.macros.c;
        acc.f += meal.macros.f;
      }
      return acc;
    },
    { p: 0, c: 0, f: 0 }
  );

  const goalMacros = MEAL_PLAN.reduce(
    (acc, meal) => {
      acc.p += meal.macros.p;
      acc.c += meal.macros.c;
      acc.f += meal.macros.f;
      return acc;
    },
    { p: 0, c: 0, f: 0 }
  );

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-6 pb-20">
        
        <header className="mb-8 pt-4 md:pt-0">
          <h1 className="text-2xl font-bold font-display uppercase tracking-tight text-white mb-2">
            Gastritis-Friendly <span className="text-primary">Fuel</span>
          </h1>
          <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3 py-1">
            Optimized for H. pylori recovery and muscle gain. Easy digestion, high protein.
          </p>
        </header>

        {/* Daily Macros Sticky Header */}
        <div className="sticky top-0 z-10 -mx-4 px-4 py-4 bg-background/80 backdrop-blur-xl border-b border-white/5 mb-6">
          <div className="flex justify-between items-end mb-2">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Today's Intake</h3>
            <span className="text-xs font-bold text-primary">{Math.round((totalMacros.p/goalMacros.p)*100 || 0)}% Goal</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-card p-2 rounded-lg border border-white/5 text-center">
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Protein</div>
              <div className="font-display font-bold text-white text-lg leading-none">{totalMacros.p}<span className="text-xs text-muted-foreground font-sans">/{goalMacros.p}g</span></div>
            </div>
            <div className="bg-card p-2 rounded-lg border border-white/5 text-center">
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Carbs</div>
              <div className="font-display font-bold text-white text-lg leading-none">{totalMacros.c}<span className="text-xs text-muted-foreground font-sans">/{goalMacros.c}g</span></div>
            </div>
            <div className="bg-card p-2 rounded-lg border border-white/5 text-center">
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Fats</div>
              <div className="font-display font-bold text-white text-lg leading-none">{totalMacros.f}<span className="text-xs text-muted-foreground font-sans">/{goalMacros.f}g</span></div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {MEAL_PLAN.map((meal, index) => {
            const isLogged = !!currentLogs[meal.id];
            
            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                key={meal.id} 
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isLogged 
                    ? "bg-primary/5 border-primary/20" 
                    : "bg-card border-white/5"
                }`}
              >
                <div className="p-4 flex gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="inline-block px-2 py-1 bg-black/40 rounded text-[10px] font-bold tracking-widest text-primary uppercase mb-2">
                          {meal.time}
                        </span>
                        <h2 className={`text-xl font-display font-bold tracking-tight ${isLogged ? 'text-primary' : 'text-white'}`}>
                          {meal.name}
                        </h2>
                      </div>
                      
                      <button 
                        onClick={() => toggleMeal(meal.id)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          isLogged 
                            ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(212,175,55,0.4)]" 
                            : "bg-white/5 text-muted-foreground hover:bg-white/10"
                        }`}
                      >
                        <CheckCircle2 size={24} />
                      </button>
                    </div>

                    <ul className="space-y-1 text-sm text-foreground/90">
                      {meal.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span> {item}
                        </li>
                      ))}
                    </ul>

                    <div className="flex gap-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground pt-2">
                      <span>P: <span className="text-white">{meal.macros.p}g</span></span>
                      <span>C: <span className="text-white">{meal.macros.c}g</span></span>
                      <span>F: <span className="text-white">{meal.macros.f}g</span></span>
                    </div>

                    {meal.notes && (
                      <div className="bg-black/30 p-3 rounded-lg flex gap-2 items-start mt-3">
                        <Info size={14} className="text-primary shrink-0 mt-0.5" />
                        <p className="text-xs text-muted-foreground">{meal.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </Layout>
  );
}

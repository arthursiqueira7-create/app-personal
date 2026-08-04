import { Layout } from "@/components/layout";
import { useState } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { format } from "date-fns";
import { Save, TrendingUp, History } from "lucide-react";

type Measurement = {
  id: string;
  date: string;
  weight: number;
  chest: number;
  waist: number;
  arms: number;
  legs: number;
};

export default function Progress() {
  const [logs, setLogs] = useLocalStorage<Measurement[]>("shape-measurements", []);
  const today = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    date: today,
    weight: "",
    chest: "",
    waist: "",
    arms: "",
    legs: ""
  });

  const [activeChart, setActiveChart] = useState<keyof Omit<Measurement, "id" | "date">>("weight");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.weight) return;

    const newLog: Measurement = {
      id: Date.now().toString(),
      date: formData.date,
      weight: Number(formData.weight) || 0,
      chest: Number(formData.chest) || 0,
      waist: Number(formData.waist) || 0,
      arms: Number(formData.arms) || 0,
      legs: Number(formData.legs) || 0,
    };

    const newLogs = [...logs, newLog].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setLogs(newLogs);
    
    // Reset form except date
    setFormData(prev => ({ ...prev, weight: "", chest: "", waist: "", arms: "", legs: "" }));
  };

  // Calculate PRs (Personal Records / changes)
  const getStats = (key: keyof Omit<Measurement, "id" | "date">) => {
    if (logs.length === 0) return { current: 0, min: 0, max: 0, change: 0 };
    
    const values = logs.map(l => l[key]).filter(v => v > 0);
    if (values.length === 0) return { current: 0, min: 0, max: 0, change: 0 };
    
    const current = values[values.length - 1];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const first = values[0];
    const change = current - first;
    
    return { current, min, max, change };
  };

  const weightStats = getStats("weight");

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 pb-24">
        
        <header className="pt-4 md:pt-0">
          <h1 className="text-2xl font-bold font-display uppercase tracking-tight text-white mb-2">
            Metrics & <span className="text-primary">Progress</span>
          </h1>
          <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3 py-1">
            Data never lies. Track your growth towards 65kg.
          </p>
        </header>

        {/* Chart Section */}
        <div className="bg-card border border-white/5 rounded-2xl p-4 md:p-6 space-y-6">
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <h2 className="text-lg font-display font-bold uppercase tracking-wider text-white">Trend</h2>
            <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
              {(["weight", "arms", "chest", "legs"] as const).map(metric => (
                <button
                  key={metric}
                  onClick={() => setActiveChart(metric)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors ${
                    activeChart === metric ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-white"
                  }`}
                >
                  {metric}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[250px] w-full">
            {logs.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={logs} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(tick) => format(new Date(tick), "MMM d")}
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    domain={['dataMin - 1', 'dataMax + 1']}
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
                    itemStyle={{ color: "#D4AF37", fontWeight: "bold" }}
                    labelStyle={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", marginBottom: "4px" }}
                  />
                  {activeChart === "weight" && (
                    <ReferenceLine y={65} stroke="rgba(212,175,55,0.3)" strokeDasharray="3 3" label={{ position: 'top', value: 'Goal 65kg', fill: 'rgba(212,175,55,0.8)', fontSize: 10 }} />
                  )}
                  <Line 
                    type="monotone" 
                    dataKey={activeChart} 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={{ fill: "#0f0f0f", stroke: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2 border border-dashed border-white/10 rounded-xl">
                <TrendingUp size={24} className="opacity-50" />
                <p className="text-sm">Log your first measurement to see the trend.</p>
              </div>
            )}
          </div>
          
          {logs.length > 0 && (
            <div className="grid grid-cols-3 gap-4 border-t border-white/5 pt-4">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Current</p>
                <p className="text-xl font-display font-bold text-white">{weightStats.current}<span className="text-sm text-muted-foreground ml-1">kg</span></p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Total Gain</p>
                <p className={`text-xl font-display font-bold ${weightStats.change >= 0 ? 'text-primary' : 'text-destructive'}`}>
                  {weightStats.change > 0 ? '+' : ''}{weightStats.change.toFixed(1)}<span className="text-sm opacity-50 ml-1">kg</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">To Goal</p>
                <p className="text-xl font-display font-bold text-white">
                  {(65 - weightStats.current).toFixed(1)}<span className="text-sm text-muted-foreground ml-1">kg</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <div className="bg-card border border-white/5 rounded-2xl p-4 md:p-6">
          <h2 className="text-lg font-display font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
            <Save size={18} className="text-primary" /> New Entry
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="col-span-2 md:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Date</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 text-primary">Weight (kg)</label>
                <input 
                  type="number" step="0.1" placeholder="0.0"
                  value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Arms (cm)</label>
                <input 
                  type="number" step="0.1" placeholder="0.0"
                  value={formData.arms} onChange={(e) => setFormData({...formData, arms: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Chest (cm)</label>
                <input 
                  type="number" step="0.1" placeholder="0.0"
                  value={formData.chest} onChange={(e) => setFormData({...formData, chest: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Waist (cm)</label>
                <input 
                  type="number" step="0.1" placeholder="0.0"
                  value={formData.waist} onChange={(e) => setFormData({...formData, waist: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Legs (cm)</label>
                <input 
                  type="number" step="0.1" placeholder="0.0"
                  value={formData.legs} onChange={(e) => setFormData({...formData, legs: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>
            
            <button 
              type="submit"
              className="w-full py-4 mt-2 bg-white/5 text-white border border-white/10 font-bold uppercase tracking-widest rounded-xl hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-300"
            >
              Save Measurements
            </button>
          </form>
        </div>

        {/* History Table */}
        <div className="bg-card border border-white/5 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center gap-2">
            <History size={18} className="text-muted-foreground" />
            <h2 className="text-sm font-display font-bold uppercase tracking-wider text-white">Log History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] text-muted-foreground uppercase tracking-widest bg-black/40">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold text-primary">Weight</th>
                  <th className="px-4 py-3 font-semibold">Arms</th>
                  <th className="px-4 py-3 font-semibold">Chest</th>
                  <th className="px-4 py-3 font-semibold">Waist</th>
                  <th className="px-4 py-3 font-semibold">Legs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {logs.slice().reverse().map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-4 text-white font-medium">{format(new Date(log.date), "MMM dd, yyyy")}</td>
                    <td className="px-4 py-4 text-primary font-bold">{log.weight}</td>
                    <td className="px-4 py-4 text-muted-foreground">{log.arms || "-"}</td>
                    <td className="px-4 py-4 text-muted-foreground">{log.chest || "-"}</td>
                    <td className="px-4 py-4 text-muted-foreground">{log.waist || "-"}</td>
                    <td className="px-4 py-4 text-muted-foreground">{log.legs || "-"}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No logs yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </Layout>
  );
}

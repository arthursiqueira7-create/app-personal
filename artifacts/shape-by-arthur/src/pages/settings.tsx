import { Layout } from "@/components/layout";
import { useTheme } from "@/hooks/use-theme";
import { User, Download, Trash2, Moon, Sun, ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleReset = () => {
    if (confirm("Are you absolutely sure? This will delete all your workout logs, photos, and progress history permanently.")) {
      localStorage.clear();
      window.location.href = "/";
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-8 pb-24">
        
        <header className="pt-4 md:pt-0">
          <h1 className="text-2xl font-bold font-display uppercase tracking-tight text-white mb-2">
            My <span className="text-primary">Profile</span>
          </h1>
          <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3 py-1">
            Arthur — athlete in progress.
          </p>
        </header>

        {/* Profile Card */}
        <div className="bg-card border border-white/5 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-20 h-20 rounded-full bg-black border-2 border-primary flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.2)]">
              <User size={32} className="text-primary" />
            </div>
            <div>
              <h2 className="text-3xl font-display font-bold text-white uppercase tracking-tighter">Arthur</h2>
              <div className="flex gap-4 mt-2">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest"><span className="text-white">17</span> Yrs</div>
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest"><span className="text-white">180</span> cm</div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-white/5">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Primary Objective</h3>
            <p className="text-sm text-white font-medium">Reach 65 kg by December 2026, gaining lean muscle and improving performance for footvolley.</p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-muted-foreground px-2">Preferences</h2>
          
          <div className="bg-card border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5">
            
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon size={18} className="text-primary" /> : <Sun size={18} className="text-primary" />}
                <div>
                  <div className="text-sm font-bold text-white uppercase tracking-wider">Appearance</div>
                  <div className="text-xs text-muted-foreground">Dark mode recommended for premium feel</div>
                </div>
              </div>
              <button 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="px-4 py-2 bg-black/40 border border-white/10 rounded-lg text-xs font-bold uppercase tracking-widest hover:border-primary transition-colors"
              >
                {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>

            {installPrompt && (
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Download size={18} className="text-primary" />
                  <div>
                    <div className="text-sm font-bold text-white uppercase tracking-wider">Install App</div>
                    <div className="text-xs text-muted-foreground">Add to home screen for quick access</div>
                  </div>
                </div>
                <button 
                  onClick={handleInstall}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity"
                >
                  Install
                </button>
              </div>
            )}

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck size={18} className="text-primary" />
                <div>
                  <div className="text-sm font-bold text-white uppercase tracking-wider">Privacy</div>
                  <div className="text-xs text-muted-foreground">All data is stored locally on your device</div>
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="space-y-4 pt-4">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-destructive px-2">Danger Zone</h2>
          
          <div className="bg-card border border-destructive/20 rounded-2xl overflow-hidden">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trash2 size={18} className="text-destructive" />
                <div>
                  <div className="text-sm font-bold text-destructive uppercase tracking-wider">Reset All Data</div>
                  <div className="text-xs text-muted-foreground">Cannot be undone</div>
                </div>
              </div>
              <button 
                onClick={handleReset}
                className="px-4 py-2 bg-destructive/10 text-destructive border border-destructive/20 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}

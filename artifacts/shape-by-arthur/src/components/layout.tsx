import { Link, useLocation } from "wouter";
import { Home, Dumbbell, Utensils, TrendingUp, Image as ImageIcon, CheckSquare, UserCircle } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/workout", label: "Workout", icon: Dumbbell },
    { href: "/nutrition", label: "Nutrition", icon: Utensils },
    { href: "/progress", label: "Progress", icon: TrendingUp },
    { href: "/photos", label: "Photos", icon: ImageIcon },
    { href: "/habits", label: "Habits", icon: CheckSquare },
    { href: "/settings", label: "Profile", icon: UserCircle },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card p-4">
        <div className="mb-8 px-4 py-2">
          <h1 className="text-2xl font-bold tracking-tighter text-primary font-display uppercase">Shape</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest">by Arthur</p>
        </div>
        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'}`}>
                <Icon size={20} className={isActive ? "text-primary" : "text-muted-foreground"} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-0 h-[100dvh] overflow-y-auto overflow-x-hidden relative">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 z-50 pb-safe">
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center p-2 min-w-[3.5rem] rounded-xl transition-all ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`p-1.5 rounded-full mb-1 ${isActive ? 'bg-primary/20' : ''}`}>
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className="text-[10px] font-medium tracking-wide opacity-80">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

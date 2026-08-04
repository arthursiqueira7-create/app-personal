import { Layout } from "@/components/layout";
import { useState, useRef } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Camera, ImagePlus, RefreshCw } from "lucide-react";
import { format } from "date-fns";

type PhotoEntry = {
  id: string;
  dateLabel: string;
  timestamp: number;
  image: string; // Base64
};

export default function Photos() {
  const [photos, setPhotos] = useLocalStorage<PhotoEntry[]>("shape-photos", []);
  
  const currentMonthLabel = format(new Date(), "MMMM yyyy");
  const [dateLabel, setDateLabel] = useState(currentMonthLabel);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compare mode states
  const [compareMode, setCompareMode] = useState(false);
  const [photo1Id, setPhoto1Id] = useState<string>("");
  const [photo2Id, setPhoto2Id] = useState<string>("");
  const [sliderPos, setSliderPos] = useState(50);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      const newPhoto: PhotoEntry = {
        id: Date.now().toString(),
        dateLabel,
        timestamp: Date.now(),
        image: base64
      };
      
      const newPhotos = [...photos, newPhoto].sort((a, b) => b.timestamp - a.timestamp);
      setPhotos(newPhotos);
    };
    reader.readAsDataURL(file);
  };

  const deletePhoto = (id: string) => {
    if(confirm("Delete this progress photo?")) {
      setPhotos(photos.filter(p => p.id !== id));
      if (photo1Id === id) setPhoto1Id("");
      if (photo2Id === id) setPhoto2Id("");
    }
  };

  const photo1 = photos.find(p => p.id === photo1Id);
  const photo2 = photos.find(p => p.id === photo2Id);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 pb-24">
        
        <header className="pt-4 md:pt-0 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold font-display uppercase tracking-tight text-white mb-2">
              Physique <span className="text-primary">Gallery</span>
            </h1>
            <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3 py-1">
              Visual proof of the grind.
            </p>
          </div>
          {photos.length >= 2 && (
            <button
              onClick={() => setCompareMode(!compareMode)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors border ${
                compareMode 
                  ? "bg-primary text-primary-foreground border-primary" 
                  : "bg-card text-white border-white/10 hover:bg-white/5"
              }`}
            >
              <RefreshCw size={14} className="inline mr-2" />
              {compareMode ? "Gallery" : "Compare"}
            </button>
          )}
        </header>

        {compareMode ? (
          <div className="bg-card border border-white/5 rounded-2xl p-4 md:p-6 space-y-6">
            <h2 className="text-lg font-display font-bold uppercase tracking-wider text-white">Compare Progress</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Before</label>
                <select 
                  value={photo1Id} 
                  onChange={(e) => setPhoto1Id(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                >
                  <option value="">Select photo...</option>
                  {photos.map(p => (
                    <option key={p.id} value={p.id}>{p.dateLabel}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">After</label>
                <select 
                  value={photo2Id} 
                  onChange={(e) => setPhoto2Id(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                >
                  <option value="">Select photo...</option>
                  {photos.map(p => (
                    <option key={p.id} value={p.id}>{p.dateLabel}</option>
                  ))}
                </select>
              </div>
            </div>

            {photo1 && photo2 ? (
              <div 
                className="relative w-full aspect-[3/4] md:aspect-video rounded-xl overflow-hidden cursor-ew-resize select-none border border-white/10 bg-black"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
                  setSliderPos((x / rect.width) * 100);
                }}
                onTouchMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
                  setSliderPos((x / rect.width) * 100);
                }}
              >
                {/* Image 2 (Background) */}
                <img src={photo2.image} alt="After" className="absolute inset-0 w-full h-full object-cover" />
                
                {/* Image 1 (Foreground masked) */}
                <div 
                  className="absolute inset-0 overflow-hidden" 
                  style={{ width: `${sliderPos}%` }}
                >
                  <img src={photo1.image} alt="Before" className="absolute inset-0 w-full h-full object-cover max-w-none" style={{ width: '100vw', minWidth: '100%' }} />
                </div>
                
                {/* Slider line */}
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-primary pointer-events-none shadow-[0_0_10px_rgba(212,175,55,0.5)]"
                  style={{ left: `calc(${sliderPos}% - 2px)` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                    <div className="flex gap-1">
                      <div className="w-0.5 h-3 bg-primary-foreground rounded-full"></div>
                      <div className="w-0.5 h-3 bg-primary-foreground rounded-full"></div>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider">
                  {photo1.dateLabel}
                </div>
                <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur text-primary px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider">
                  {photo2.dateLabel}
                </div>
              </div>
            ) : (
              <div className="aspect-video flex items-center justify-center border-2 border-dashed border-white/10 rounded-xl text-muted-foreground uppercase tracking-widest text-xs font-bold">
                Select two photos to compare
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Upload Section */}
            <div className="bg-card border border-white/5 rounded-2xl p-4 md:p-6 flex flex-col md:flex-row gap-4 items-end">
              <div className="w-full md:w-auto flex-1">
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Month Label</label>
                <input 
                  type="text" 
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                />
              </div>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full md:w-auto px-6 py-3 bg-primary text-primary-foreground font-bold uppercase tracking-widest rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Camera size={18} /> Add Photo
              </button>
            </div>

            {/* Gallery */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative group rounded-2xl overflow-hidden aspect-[3/4] border border-white/10 bg-black">
                  <img src={photo.image} alt={photo.dateLabel} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-100 flex flex-col justify-end p-4">
                    <span className="text-white font-display font-bold uppercase tracking-wider">{photo.dateLabel}</span>
                    <span className="text-[10px] text-muted-foreground uppercase">{format(photo.timestamp, "MMM dd, yyyy")}</span>
                  </div>
                  <button 
                    onClick={() => deletePhoto(photo.id)}
                    className="absolute top-2 right-2 bg-black/50 text-white/50 hover:text-destructive hover:bg-black/80 p-2 rounded-full backdrop-blur opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                  </button>
                </div>
              ))}
              
              {photos.length === 0 && (
                <div className="col-span-2 md:col-span-3 py-16 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-white/5 rounded-2xl">
                  <ImagePlus size={32} className="mb-4 opacity-50" />
                  <p className="text-sm font-medium uppercase tracking-wider">No photos yet.</p>
                  <p className="text-xs opacity-50 mt-1">Start documenting your journey.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

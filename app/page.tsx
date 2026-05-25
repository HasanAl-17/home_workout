"use client";
import React, { useState, useEffect, useRef } from 'react';

type NavigateFn = (page: string) => void;
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Menu, Search, Play, ArrowRight, ChevronLeft, Activity, Flame, Zap, Crosshair, User, Settings, Pause, SkipForward, TrendingUp, HeartPulse } from 'lucide-react';

// --- STYLES & FONTS INJECTION ---
const injectStyles = () => {
  if (typeof window !== 'undefined') {
    const style = document.createElement('style');
    style.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Oswald:wght@400;500;600;700&display=swap');
      
      body {
        background-color: #030303;
        color: #F3F3F3;
        font-family: 'Inter', sans-serif;
        overflow-x: hidden;
        cursor: none; 
      }
      
      .font-athletic {
        font-family: 'Oswald', sans-serif;
        text-transform: uppercase;
      }

      .hide-scrollbar::-webkit-scrollbar {
        display: none;
      }
      .hide-scrollbar {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }

      .glass-panel {
        background: rgba(255, 255, 255, 0.02);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.05);
      }
      
      .text-outline {
        color: transparent;
        -webkit-text-stroke: 1px rgba(255, 255, 255, 0.2);
      }

      .text-outline-lime {
        color: transparent;
        -webkit-text-stroke: 1px #CCFF00;
      }
      
      .lime-glow {
        box-shadow: 0 0 40px rgba(204, 255, 0, 0.15);
      }
      
      .bg-lime-accent {
        background-color: #CCFF00;
        color: #000;
      }
      
      .text-lime-accent {
        color: #CCFF00;
      }

      .bg-orange-accent {
        background-color: #FF4500;
      }
    `;
    document.head.appendChild(style);
  }
};

// --- MOCK DATA ---
const WORKOUTS = [
  { id: 1, title: "Savage Strength", trainer: "Marcus Cole", category: "Strength", time: "45 min", intensity: "High", img: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop", span: "col-span-2 row-span-2" },
  { id: 2, title: "Neon HIIT", trainer: "Sarah Jenkins", category: "Cardio", time: "20 min", intensity: "Extreme", img: "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?q=80&w=1000&auto=format&fit=crop", span: "col-span-1 row-span-1" },
  { id: 3, title: "Deep Mobility", trainer: "Dr. Chen", category: "Recovery", time: "30 min", intensity: "Low", img: "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop", span: "col-span-1 row-span-1" },
  { id: 4, title: "Core Shred", trainer: "Jax", category: "Bodyweight", time: "15 min", intensity: "Medium", img: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=1000&auto=format&fit=crop", span: "col-span-2 row-span-1" },
];

const METRICS = [
  { label: "Strain", value: "18.4", icon: <Flame size={20} className="text-[#FF4500]" /> },
  { label: "Recovery", value: "92%", icon: <Activity size={20} className="text-[#CCFF00]" /> },
  { label: "Calories", value: "840", icon: <Zap size={20} className="text-[#CCFF00]" /> },
];

// --- UTILITY COMPONENTS ---
const athleticEasing: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CustomCursor: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const updateMouse = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      setIsHovering(!!target?.closest('.interactive'));
    };

    window.addEventListener('mousemove', updateMouse);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', updateMouse);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-3 h-3 bg-[#CCFF00] rounded-full pointer-events-none z-[9999] mix-blend-difference"
        animate={{
          x: mousePos.x - 6,
          y: mousePos.y - 6,
          scale: isHovering ? 0 : 1,
        }}
        transition={{ type: "tween", ease: "backOut", duration: 0.1 }}
      />
      <motion.div
        className="fixed top-0 left-0 w-12 h-12 border-2 border-[#CCFF00] rounded-full pointer-events-none z-[9998] mix-blend-difference flex items-center justify-center"
        animate={{
          x: mousePos.x - 24,
          y: mousePos.y - 24,
          scale: isHovering ? 1.5 : 1,
          borderColor: isHovering ? 'rgba(204, 255, 0, 1)' : 'rgba(204, 255, 0, 0.3)'
        }}
        transition={{ type: "spring", stiffness: 200, damping: 20, mass: 0.5 }}
      >
        {isHovering && <motion.div initial={{opacity:0}} animate={{opacity:1}} className="w-1.5 h-1.5 bg-[#CCFF00] rounded-full" />}
      </motion.div>
    </>
  );
};

const MagneticButton: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: (e?: React.MouseEvent) => void;
  variant?: 'outline' | 'primary';
}> = ({ children, className = '', onClick = () => {}, variant = 'outline' }) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const { height, width, left, top } = rect;
    setPosition({ x: (clientX - (left + width / 2)) * 0.2, y: (clientY - (top + height / 2)) * 0.2 });
  };

  const reset = () => setPosition({ x: 0, y: 0 });

  const baseStyle = "interactive relative overflow-hidden flex items-center justify-center font-athletic tracking-wider font-bold transition-all duration-300";
  const variants: Record<'primary' | 'outline', string> = {
    primary: "bg-[#CCFF00] text-black hover:bg-white",
    outline: "border border-white/20 bg-white/5 backdrop-blur-md text-white hover:bg-[#CCFF00] hover:text-black hover:border-[#CCFF00]"
  };

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      onClick={onClick}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
};

const KineticText: React.FC<{ text: string; className?: string }> = ({ text, className = "" }) => {
  return (
    <span className={`inline-flex overflow-hidden ${className}`}>
      {text.split("").map((char: string, i: number) => (
        <motion.span
          key={i}
          initial={{ y: "100%", opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.6, ease: athleticEasing, delay: i * 0.03 }}
          className="inline-block"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
};

const Marquee = () => {
  return (
    <div className="w-full overflow-hidden whitespace-nowrap bg-[#CCFF00] py-3 flex items-center relative z-20">
      <motion.div 
        className="flex gap-8 items-center"
        animate={{ x: [0, -1035] }}
        transition={{ repeat: Infinity, ease: "linear", duration: 15 }}
      >
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex items-center gap-8">
            <span className="font-athletic text-black text-2xl font-bold tracking-widest">DEFY YOUR LIMITS</span>
            <Zap size={24} fill="currentColor" className="text-black" />
            <span className="font-athletic text-black text-2xl font-bold tracking-widest text-outline" style={{ WebkitTextStroke: '1px black' }}>STRENGTH REDEFINED</span>
            <Crosshair size={24} fill="currentColor" className="text-black" />
          </div>
        ))}
      </motion.div>
    </div>
  );
};

// --- MAIN PAGES ---
const HomePage: React.FC<{ navigate: NavigateFn }> = ({ navigate }) => {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="w-full">
      {/* Hero Section */}
      <section className="relative h-screen flex flex-col justify-center overflow-hidden">
        <motion.div style={{ y, opacity, scale }} className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop" 
            alt="Athlete Training" 
            className="w-full h-full object-cover filter brightness-[0.3] contrast-[1.2] grayscale-[0.2]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-transparent opacity-90" />
        </motion.div>

        <div className="relative z-10 px-6 md:px-12 max-w-[1600px] w-full mx-auto mt-20">
          <motion.div 
            initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
            className="flex items-center gap-3 mb-6"
          >
            <div className="w-2 h-2 bg-[#CCFF00] rounded-full animate-pulse" />
            <span className="font-athletic text-[#CCFF00] tracking-widest text-sm uppercase">AI-Powered Ecosystem</span>
          </motion.div>
          
          <h1 className="font-athletic text-7xl md:text-[10rem] leading-[0.85] tracking-tighter mb-8 flex flex-col">
            <span className="text-white relative z-10"><KineticText text="PULSE." /></span>
            <span className="text-outline-lime -mt-4 md:-mt-8 relative z-0"><KineticText text="KINETIC" /></span>
          </h1>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-8 max-w-2xl">
            <motion.p 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }}
              className="text-white/60 text-lg font-light leading-relaxed"
            >
              The definitive home workout experience. Cinematic coaching, precision analytics, and brutal efficiency engineered for your transformation.
            </motion.p>
            
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 1, ease: athleticEasing }}>
              <MagneticButton onClick={() => navigate('programs')} variant="primary" className="px-10 py-5 rounded-full text-lg w-full md:w-auto">
                START TRAINING <ArrowRight size={20} className="ml-2" />
              </MagneticButton>
            </motion.div>
          </div>
        </div>
      </section>

      <Marquee />

      {/* Daily AI Recommendation */}
      <section className="py-24 px-6 md:px-12 max-w-[1600px] mx-auto">
        <div className="glass-panel p-1 border-l-4 border-[#CCFF00] rounded-2xl relative overflow-hidden group interactive cursor-pointer" onClick={() => navigate('player')}>
           <div className="absolute inset-0 bg-gradient-to-r from-[#CCFF00]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
           <div className="p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
              <div className="flex-1">
                <div className="flex items-center gap-2 text-[#CCFF00] mb-4 font-athletic tracking-wider">
                  <Zap size={18} fill="currentColor" /> AI OPTIMIZED FOR YOU
                </div>
                <h2 className="font-athletic text-4xl md:text-5xl mb-4 text-white">METABOLIC OVERDRIVE</h2>
                <p className="text-white/60 mb-6 max-w-md">Based on your 92% recovery score, we recommend a high-intensity interval session to maximize fat oxidation.</p>
                <div className="flex gap-4 text-sm font-medium text-white/40">
                  <span className="bg-white/10 px-3 py-1 rounded-full">35 MIN</span>
                  <span className="bg-white/10 px-3 py-1 rounded-full">HIIT</span>
                  <span className="bg-white/10 px-3 py-1 rounded-full text-[#FF4500]">450 KCAL</span>
                </div>
              </div>
              
              <div className="w-full md:w-1/3 relative aspect-video rounded-xl overflow-hidden group-hover:scale-105 transition-transform duration-700">
                <img src="https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=800&auto=format&fit=crop" className="w-full h-full object-cover" alt="Workout preview" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                   <div className="w-16 h-16 bg-[#CCFF00] rounded-full flex items-center justify-center text-black">
                     <Play fill="currentColor" size={24} className="ml-1" />
                   </div>
                </div>
              </div>
           </div>
        </div>
      </section>

      {/* Programs Bento Grid */}
      <section className="py-12 px-6 md:px-12 max-w-[1600px] mx-auto mb-32">
        <div className="flex justify-between items-end mb-12">
          <div>
             <h2 className="font-athletic text-5xl md:text-6xl tracking-tight mb-2"><KineticText text="PROGRAMS" /></h2>
             <p className="text-white/50">Curated routines. Elite results.</p>
          </div>
          <button onClick={() => navigate('programs')} className="interactive font-athletic tracking-widest text-[#CCFF00] border-b border-[#CCFF00] pb-1 hover:text-white hover:border-white transition-colors duration-300 uppercase">
            View Library
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 auto-rows-[300px] gap-4 md:gap-6">
          {WORKOUTS.map((wk, i) => (
            <motion.div 
              key={wk.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: athleticEasing }}
              className={`group relative overflow-hidden rounded-2xl cursor-pointer interactive ${wk.span}`}
              onClick={() => navigate('player')}
            >
              <img 
                src={wk.img} 
                alt={wk.title} 
                className="w-full h-full object-cover transition-transform duration-[1s] ease-out group-hover:scale-110 filter grayscale-[30%] group-hover:grayscale-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="absolute top-6 left-6 flex gap-2">
                 <span className="bg-[#CCFF00] text-black font-athletic text-xs px-3 py-1 rounded-sm uppercase tracking-wider font-bold">
                   {wk.category}
                 </span>
                 {wk.intensity === 'Extreme' && (
                   <span className="bg-[#FF4500] text-white font-athletic text-xs px-3 py-1 rounded-sm uppercase tracking-wider font-bold flex items-center gap-1">
                     <Flame size={12}/> Extreme
                   </span>
                 )}
              </div>

              <div className="absolute bottom-0 left-0 p-8 w-full">
                <h3 className="font-athletic text-4xl text-white mb-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  {wk.title}
                </h3>
                <div className="flex items-center gap-4 text-white/70 text-sm transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-75">
                  <span className="flex items-center gap-1"><User size={14}/> {wk.trainer}</span>
                  <span className="w-1 h-1 bg-white/30 rounded-full" />
                  <span>{wk.time}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
};

const ProgramsPage: React.FC<{ navigate: NavigateFn }> = ({ navigate }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen pt-32 px-6 md:px-12 max-w-[1600px] mx-auto pb-24"
    >
      <div className="mb-16">
        <h1 className="font-athletic text-6xl md:text-8xl tracking-tight mb-8">DISCOVER</h1>
        
        {/* Athletic Filters */}
        <div className="flex flex-wrap gap-3 items-center text-sm font-athletic tracking-widest uppercase">
          <button className="interactive bg-[#CCFF00] text-black px-6 py-2 rounded-full font-bold">All</button>
          <button className="interactive glass-panel text-white hover:bg-white/10 transition-colors px-6 py-2 rounded-full">Strength</button>
          <button className="interactive glass-panel text-white hover:bg-white/10 transition-colors px-6 py-2 rounded-full">Cardio</button>
          <button className="interactive glass-panel text-white hover:bg-white/10 transition-colors px-6 py-2 rounded-full">Mobility</button>
          <button className="interactive glass-panel text-white hover:bg-white/10 transition-colors px-6 py-2 rounded-full">Yoga</button>
          
          <div className="ml-auto glass-panel flex items-center gap-3 px-6 py-2 rounded-full w-full md:w-auto mt-4 md:mt-0">
            <Search size={16} className="text-[#CCFF00]" />
            <input 
              type="text" 
              placeholder="SEARCH PROTOCOLS..." 
              className="bg-transparent border-none outline-none text-white placeholder-white/30 font-inter text-sm w-full md:w-48"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...WORKOUTS, ...WORKOUTS].map((wk, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
            className="group relative h-[400px] rounded-2xl overflow-hidden cursor-pointer interactive"
            onClick={() => navigate('player')}
          >
            <img src={wk.img} alt={wk.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            
            <div className="absolute bottom-6 left-6 right-6">
               <div className="flex justify-between items-end">
                 <div>
                   <span className="text-[#CCFF00] font-athletic text-xs tracking-widest mb-2 block">{wk.category} • {wk.time}</span>
                   <h3 className="font-athletic text-3xl text-white">{wk.title}</h3>
                 </div>
                 <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-[#CCFF00] group-hover:text-black transition-colors">
                   <Play size={16} fill="currentColor" />
                 </div>
               </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const PlayerPage: React.FC<{ navigate: NavigateFn }> = ({ navigate }) => {
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Fake progress simulation
  useEffect(() => {
    if(!isPlaying) return;
    const interval = setInterval(() => {
      setProgress(p => p >= 100 ? 100 : p + 0.1);
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[100] bg-black text-white flex flex-col"
    >
      {/* Background Video/Image Simulation */}
      <div className="absolute inset-0 z-0">
         <img src="https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=2000&auto=format&fit=crop" className="w-full h-full object-cover opacity-60" alt="Session workout" />
         <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/80" />
      </div>

      {/* Top HUD */}
      <header className="relative z-10 p-6 flex justify-between items-center w-full">
        <button onClick={() => navigate('home')} className="interactive flex items-center gap-2 font-athletic tracking-widest text-sm hover:text-[#CCFF00] transition-colors">
          <ChevronLeft size={20} /> END SESSION
        </button>
        <div className="flex items-center gap-6 glass-panel px-6 py-2 rounded-full">
           <div className="flex items-center gap-2 text-[#CCFF00]">
             <HeartPulse size={18} className="animate-pulse" /> <span className="font-athletic text-xl">142 BPM</span>
           </div>
           <div className="w-[1px] h-4 bg-white/20" />
           <div className="flex items-center gap-2 text-[#FF4500]">
             <Flame size={18} /> <span className="font-athletic text-xl">120 KCAL</span>
           </div>
        </div>
        <button className="interactive text-white/50 hover:text-white"><Settings size={24}/></button>
      </header>

      {/* Center content - Active Exercise */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4">
         <motion.div 
           initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} 
           className="relative"
         >
           {/* Circular Progress Ring */}
           <svg className="w-64 h-64 md:w-80 md:h-80 transform -rotate-90">
              <circle cx="50%" cy="50%" r="48%" stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="none" />
              <circle cx="50%" cy="50%" r="48%" stroke="#CCFF00" strokeWidth="6" fill="none" strokeDasharray="301.59" strokeDashoffset={301.59 - (progress / 100) * 301.59} strokeLinecap="round" className="transition-all duration-100 ease-linear" />
           </svg>
           <div className="absolute inset-0 flex flex-col items-center justify-center">
             <span className="font-athletic text-6xl md:text-8xl tracking-tighter">00:45</span>
             <span className="text-[#CCFF00] font-athletic tracking-widest mt-2">ACTIVE</span>
           </div>
         </motion.div>
         
         <div className="mt-12">
            <h2 className="font-athletic text-5xl md:text-7xl mb-2 text-glow">KETTLEBELL SWINGS</h2>
            <p className="text-white/60 text-lg uppercase tracking-widest font-bold">Set 2 of 4 • 20 Reps Target</p>
         </div>
      </div>

      {/* Bottom HUD - Controls & Up Next */}
      <div className="relative z-10 p-6 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
         <div className="flex gap-4">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="interactive w-16 h-16 rounded-full bg-[#CCFF00] text-black flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? <Pause fill="currentColor" size={24}/> : <Play fill="currentColor" size={24} className="ml-1"/>}
            </button>
            <button className="interactive w-16 h-16 rounded-full glass-panel flex items-center justify-center hover:bg-white/10 transition-colors">
              <SkipForward size={24}/>
            </button>
         </div>

         <div className="glass-panel p-4 rounded-xl flex items-center gap-4 w-full md:w-auto max-w-sm">
           <img src="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=200&auto=format&fit=crop" className="w-16 h-16 rounded-lg object-cover" alt="Next exercise" />
           <div>
             <span className="text-[#CCFF00] font-athletic text-xs tracking-widest uppercase">Up Next</span>
             <h4 className="font-athletic text-xl">BURPEES</h4>
             <p className="text-sm text-white/50">45 sec work • 15 sec rest</p>
           </div>
         </div>
      </div>
    </motion.div>
  );
};

const DashboardPage: React.FC<{ navigate?: NavigateFn }> = ({ navigate }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="min-h-screen pt-32 px-6 md:px-12 max-w-[1600px] mx-auto pb-24"
    >
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6">
          <div>
            <h1 className="font-athletic text-5xl md:text-6xl mb-2">PERFORMANCE HUD</h1>
            <p className="text-white/50">Your analytics and physiological data.</p>
          </div>
          <MagneticButton className="px-6 py-3 rounded-full flex items-center gap-2 text-sm">
            <Settings size={16} /> ACCOUNT SETTINGS
          </MagneticButton>
       </div>

       {/* Top Stats */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {METRICS.map((metric, i) => (
             <div key={i} className="glass-panel p-8 rounded-2xl flex flex-col justify-between h-40">
                <div className="flex justify-between items-center text-white/50 text-sm font-athletic tracking-widest">
                  {metric.label} {metric.icon}
                </div>
                <h3 className="font-athletic text-6xl tracking-tighter">{metric.value}</h3>
             </div>
          ))}
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Activity Chart Area */}
         <div className="lg:col-span-2 glass-panel p-8 rounded-2xl h-[400px] flex flex-col">
            <div className="flex justify-between items-center mb-8">
               <h3 className="font-athletic text-2xl tracking-widest">WEEKLY OUTPUT</h3>
               <span className="text-[#CCFF00] flex items-center gap-2 text-sm"><TrendingUp size={16}/> +14% vs last week</span>
            </div>
            
            {/* Minimalist Bar Chart Simulation */}
            <div className="flex-1 flex items-end justify-between gap-2 md:gap-6 mt-auto border-b border-white/10 pb-4">
              {[40, 65, 30, 90, 75, 45, 100].map((h, i) => (
                <div key={i} className="w-full flex flex-col items-center gap-4 group">
                  <motion.div 
                    className={`w-full rounded-t-md transition-colors ${i === 6 ? 'bg-[#CCFF00]' : 'bg-white/20 group-hover:bg-white/40'}`}
                    initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ duration: 1, delay: i * 0.1, ease: athleticEasing }}
                  />
                  <span className="text-white/40 text-xs font-athletic">{['M','T','W','T','F','S','S'][i]}</span>
                </div>
              ))}
            </div>
         </div>

         {/* Goals/Streak */}
         <div className="glass-panel p-8 rounded-2xl flex flex-col h-[400px]">
            <h3 className="font-athletic text-2xl tracking-widest mb-6">CURRENT STREAK</h3>
            <div className="flex-1 flex flex-col items-center justify-center relative">
               {/* Glowing Orb for Streak */}
               <div className="w-48 h-48 rounded-full border-4 border-dashed border-[#FF4500] flex items-center justify-center animate-[spin_20s_linear_infinite] absolute" />
               <div className="relative z-10 text-center flex flex-col items-center">
                 <Flame size={40} className="text-[#FF4500] mb-2" />
                 <span className="font-athletic text-7xl tracking-tighter">14</span>
                 <span className="font-athletic text-white/50 tracking-widest mt-1">DAYS</span>
               </div>
            </div>
            <MagneticButton variant="primary" className="w-full py-4 rounded-xl mt-6">
                LOG WORKOUT
            </MagneticButton>
         </div>
       </div>
    </motion.div>
  );
};

// --- APP SHELL & NAVIGATION ---
export default function App() {
  const [currentPage, setCurrentPage] = useState('home');

  useEffect(() => {
    injectStyles();
  }, []);

  const navigate = (page: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-[#030303] text-white selection:bg-[#CCFF00]/30 selection:text-white">
      <CustomCursor />
      
      {/* Universal Navigation (Hidden in Player mode) */}
      {currentPage !== 'player' && (
        <nav className="fixed top-0 left-0 w-full p-6 z-50 flex justify-between items-center mix-blend-difference text-white">
          <div 
            className="font-athletic text-3xl tracking-tighter cursor-pointer interactive flex items-center gap-2"
            onClick={() => navigate('home')}
          >
            PULSE <span className="w-2 h-2 rounded-full bg-[#CCFF00]" />
          </div>
          
          <div className="hidden md:flex gap-8 text-sm uppercase font-athletic tracking-widest items-center">
            <button onClick={() => navigate('home')} className={`interactive transition-colors ${currentPage === 'home' ? 'text-[#CCFF00]' : 'hover:text-white/70'}`}>Dashboard</button>
            <button onClick={() => navigate('programs')} className={`interactive transition-colors ${currentPage === 'programs' ? 'text-[#CCFF00]' : 'hover:text-white/70'}`}>Programs</button>
            <button className="interactive hover:text-white/70 transition-colors">Recovery</button>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={() => navigate('dashboard')} className="interactive flex items-center gap-2 font-athletic tracking-widest text-sm bg-white/10 px-4 py-2 rounded-full hover:bg-[#CCFF00] hover:text-black transition-colors">
              <User size={16} /> PROFILE
            </button>
            <button className="md:hidden interactive text-[#CCFF00]"><Menu size={28} /></button>
          </div>
        </nav>
      )}

      {/* Page Content with AnimatePresence */}
      <AnimatePresence mode="wait">
        {currentPage === 'home' && <HomePage key="home" navigate={navigate} />}
        {currentPage === 'programs' && <ProgramsPage key="programs" navigate={navigate} />}
        {currentPage === 'player' && <PlayerPage key="player" navigate={navigate} />}
        {currentPage === 'dashboard' && <DashboardPage key="dashboard" navigate={navigate} />}
      </AnimatePresence>

      {/* Footer (Hidden in Player mode) */}
      {currentPage !== 'player' && (
        <footer className="bg-[#030303] pt-24 pb-12 px-6 md:px-12 border-t border-white/10 relative z-10">
          <div className="max-w-[1600px] mx-auto flex flex-col items-center">
            <h2 className="font-athletic text-[15vw] leading-none tracking-tighter text-white/5 mb-12 select-none text-center">
              PULSE
            </h2>
            <div className="w-full flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-white/40 uppercase font-athletic tracking-widest">
              <div className="flex gap-6">
                <span className="hover:text-[#CCFF00] cursor-pointer transition-colors interactive">Instagram</span>
                <span className="hover:text-[#CCFF00] cursor-pointer transition-colors interactive">Twitter</span>
                <span className="hover:text-[#CCFF00] cursor-pointer transition-colors interactive">YouTube</span>
              </div>
              <div className="text-white/20 font-inter text-xs normal-case tracking-normal">
                © {new Date().getFullYear()} PULSE KINETIC. ALL RIGHTS RESERVED.
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
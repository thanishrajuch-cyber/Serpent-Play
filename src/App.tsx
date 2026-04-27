import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Trophy } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Neon Drift (AI Generated)', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Cyber Pulse (AI Generated)', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Grid Runner (AI Generated)', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

const GRID_SIZE = 20;
const INITIAL_SNAKE = [[10, 10], [10, 11], [10, 12]];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function App() {
  const audioRef = useRef<HTMLAudioElement>(null);
  
  // Audio state
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(0.5);

  // Game state
  const [snake, setSnake] = useState<number[][]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const directionRef = useRef(INITIAL_DIRECTION);
  const [food, setFood] = useState<number[]>([5, 5]);
  const foodRef = useRef<number[]>([5, 5]);
  const [gameOver, setGameOver] = useState(false);
  const [isGamePlaying, setIsGamePlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Audio effect
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (isPlayingMusic) {
        audioRef.current.play().catch(e => console.log('Audio play failed:', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlayingMusic, currentTrack, volume]);

  const togglePlay = () => setIsPlayingMusic(!isPlayingMusic);
  const skipTrack = (dir: number) => {
    setCurrentTrack(prev => (prev + dir + TRACKS.length) % TRACKS.length);
  };
  const onTrackEnded = () => skipTrack(1);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D", " "].includes(e.key)) {
        e.preventDefault();
      }
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleGameOverRef = useRef(() => {});
  handleGameOverRef.current = () => {
    setGameOver(true);
    setIsGamePlaying(false);
    setHighScore(prev => Math.max(prev, score));
  };

  // Game loop
  useEffect(() => {
    if (!isGamePlaying || gameOver) return;

    const moveSnake = () => {
      setSnake(prev => {
        const head = prev[0];
        const currentDir = directionRef.current;
        const newHead = [head[0] + currentDir.x, head[1] + currentDir.y];
        
        // Wall collision
        if (newHead[0] < 0 || newHead[0] >= GRID_SIZE || newHead[1] < 0 || newHead[1] >= GRID_SIZE) {
          handleGameOverRef.current();
          return prev;
        }
        
        // Self collision
        if (prev.some(seg => seg[0] === newHead[0] && seg[1] === newHead[1])) {
          handleGameOverRef.current();
          return prev;
        }

        const newSnake = [newHead, ...prev];
        const currentFood = foodRef.current;

        // Eat food
        if (newHead[0] === currentFood[0] && newHead[1] === currentFood[1]) {
          setScore(s => s + 10);
          let newFood: number[];
          do {
            newFood = [Math.floor(Math.random() * GRID_SIZE), Math.floor(Math.random() * GRID_SIZE)];
          } while (newSnake.some(seg => seg[0] === newFood[0] && seg[1] === newFood[1]));
          setFood(newFood);
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, 120);
    return () => clearInterval(intervalId);
  }, [isGamePlaying, gameOver]);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    
    let initialFood: number[];
    do {
      initialFood = [Math.floor(Math.random() * GRID_SIZE), Math.floor(Math.random() * GRID_SIZE)];
    } while (INITIAL_SNAKE.some(seg => seg[0] === initialFood[0] && seg[1] === initialFood[1]));
    setFood(initialFood);
    
    setIsGamePlaying(true);

    if (!isPlayingMusic) {
      setIsPlayingMusic(true);
    }
  };

  return (
    <div className="min-h-screen bg-black text-cyan-400 font-mono relative overflow-hidden flex flex-col items-center select-none">
      {/* Grid Pattern Background */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20" 
        style={{
          backgroundImage: `
            linear-gradient(to right, #06b6d4 1px, transparent 1px),
            linear-gradient(to bottom, #06b6d4 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(circle at center, black, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black, transparent 80%)'
        }} 
      />
      
      <div className="z-10 w-full max-w-5xl p-6 flex flex-col items-center flex-1">
        
        {/* Main Header */}
        <h1 className="text-4xl md:text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-cyan-400 mb-8 drop-shadow-[0_0_15px_rgba(217,70,239,0.8)] text-center animate-pulse">
          NEON_SERPENT
        </h1>

        <div className="flex flex-col lg:flex-row gap-10 w-full items-center lg:items-start justify-center">
          
          {/* Game Container */}
          <div className="flex flex-col items-center w-full max-w-[400px]">
            {/* Stats Bar */}
            <div className="w-full flex justify-between px-5 py-3 border border-cyan-800/80 bg-neutral-900/80 mb-6 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.3)] backdrop-blur-md">
               <div className="flex items-center gap-3">
                 <span className="text-cyan-600 font-bold tracking-widest text-sm">SCORE</span>
                 <span className="text-fuchsia-400 font-bold text-2xl drop-shadow-[0_0_8px_rgba(217,70,239,0.5)]">{score}</span>
               </div>
               <div className="flex items-center gap-3 text-cyan-700">
                 <Trophy size={18} className="text-cyan-500" />
                 <span className="tracking-widest font-bold">HIGH: {highScore}</span>
               </div>
            </div>

            {/* Game Board */}
            <div 
              className="relative bg-neutral-950 border-2 border-cyan-500/50 rounded-xl overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.2)] w-full aspect-square"
            >
              {!isGamePlaying && !gameOver && (
                <div className="absolute inset-0 bg-neutral-950/60 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center">
                  <button 
                    onClick={startGame} 
                    className="px-8 py-3 border border-fuchsia-500 text-fuchsia-400 uppercase tracking-widest font-bold rounded-lg hover:bg-fuchsia-500/20 hover:shadow-[0_0_20px_rgba(217,70,239,0.4)] transition-all transform hover:scale-105 active:scale-95"
                  >
                    Start Sequence
                  </button>
                </div>
              )}
              {gameOver && (
                <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-6">
                  <h2 className="text-2xl font-bold text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)] tracking-widest">SYSTEM FAILURE</h2>
                  <div className="text-cyan-300 font-bold tracking-wider">FINAL SCORE: <span className="text-fuchsia-400">{score}</span></div>
                  <button 
                    onClick={startGame} 
                    className="px-8 py-3 border border-cyan-500 text-cyan-400 uppercase tracking-widest font-bold rounded-lg hover:bg-cyan-500/20 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all transform hover:scale-105 active:scale-95"
                  >
                    Reboot System
                  </button>
                </div>
              )}

              {/* Snake */}
              {snake.map((segment, index) => {
                const isHead = index === 0;
                return (
                  <div 
                    key={`${index}-${segment[0]}-${segment[1]}`}
                    className={`absolute rounded-sm border border-black/20 ${isHead ? 'bg-fuchsia-400 shadow-[0_0_15px_rgba(217,70,239,0.8)] z-10' : 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)] opacity-90'}`}
                    style={{
                      width: `${100 / GRID_SIZE}%`,
                      height: `${100 / GRID_SIZE}%`,
                      left: `${(segment[0] / GRID_SIZE) * 100}%`,
                      top: `${(segment[1] / GRID_SIZE) * 100}%`,
                    }}
                  />
                );
              })}

              {/* Food */}
              <div 
                className="absolute bg-green-400 rounded-full shadow-[0_0_20px_rgba(74,222,128,1)] animate-pulse"
                style={{
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  left: `${(food[0] / GRID_SIZE) * 100}%`,
                  top: `${(food[1] / GRID_SIZE) * 100}%`,
                  transform: 'scale(0.8)'
                }}
              />
            </div>
            {/* Controls Hint */}
            <div className="mt-8 text-cyan-800/80 text-xs tracking-[0.2em] font-bold text-center">
              USE <span className="text-cyan-500">ARROW KEYS</span> OR <span className="text-cyan-500">W A S D</span>
            </div>
          </div>

          {/* Music Player Sidebar */}
          <div className="w-full max-w-[320px] border border-fuchsia-900/50 bg-neutral-900/40 p-6 rounded-2xl backdrop-blur-md shadow-[0_0_30px_rgba(217,70,239,0.1)] relative overflow-hidden group">
            {/* Decorative corners */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-fuchsia-500/30 rounded-tl-xl m-2" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-500/30 rounded-br-xl m-2" />

            <div className="text-center tracking-[0.2em] text-fuchsia-500/70 text-[10px] mb-6 font-bold pb-2 border-b border-fuchsia-900/30">
              AUDIO INTERFACE
            </div>
            
            <div className="flex flex-col gap-6">
               {/* Visualizer Circle */}
               <div className="flex items-center justify-center w-full aspect-square bg-black/40 rounded-full border-2 border-fuchsia-900/30 p-2 relative overflow-hidden shadow-inner mx-auto mb-2 max-w-[200px]">
                 <div className={`absolute inset-0 bg-gradient-to-tr from-fuchsia-900/20 to-cyan-900/20 ${isPlayingMusic ? 'animate-pulse' : ''}`} />
                 <div className={`w-full h-full rounded-full border border-dashed border-cyan-500/30 flex items-center justify-center ${isPlayingMusic ? 'animate-[spin_4s_linear_infinite]' : ''}`}>
                    <div className="w-3/4 h-3/4 rounded-full border border-dotted border-fuchsia-500/30 flex items-center justify-center">
                      <div className={`w-1/2 h-1/2 rounded-full bg-gradient-to-br from-fuchsia-500/20 to-cyan-500/20 blur-md ${isPlayingMusic ? 'animate-ping duration-1000' : ''}`} />
                    </div>
                 </div>
                 {/* Equalizer bars fake */}
                 {isPlayingMusic && (
                   <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-end gap-1 h-8 opacity-70">
                     {[1,2,3,4,5].map(i => (
                       <div key={i} className="w-1 bg-cyan-400 rounded-t-sm" style={{ 
                         height: `${Math.random() * 100}%`,
                         animation: `equalizer ${0.5 + Math.random() * 0.5}s ease-in-out infinite alternate`
                       }} />
                     ))}
                   </div>
                 )}
               </div>

               <style dangerouslySetInnerHTML={{__html: `
                 @keyframes equalizer {
                   0% { height: 20%; }
                   100% { height: 100%; }
                 }
               `}} />

               {/* Track Info */}
               <div className="text-center px-2">
                 <div className="text-cyan-300 font-bold truncate text-sm tracking-wider drop-shadow-md">
                   {TRACKS[currentTrack].title}
                 </div>
                 <div className="text-fuchsia-500/80 text-[10px] tracking-widest mt-2 uppercase">TRACK 0{TRACKS[currentTrack].id}</div>
               </div>

               {/* Controls */}
               <div className="flex items-center justify-center gap-5 mt-2">
                 <button 
                   onClick={() => skipTrack(-1)}
                   className="p-2 text-fuchsia-600 hover:text-fuchsia-400 hover:scale-110 transition-all active:scale-95"
                 >
                   <SkipBack size={20} fill="currentColor" />
                 </button>
                 <button 
                   onClick={togglePlay}
                   className="p-4 bg-black/50 border border-fuchsia-500/50 text-fuchsia-400 rounded-full hover:bg-fuchsia-900/30 hover:border-fuchsia-400 hover:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all scale-110 active:scale-95"
                 >
                   {isPlayingMusic ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                 </button>
                 <button 
                   onClick={() => skipTrack(1)}
                   className="p-2 text-fuchsia-600 hover:text-fuchsia-400 hover:scale-110 transition-all active:scale-95"
                 >
                   <SkipForward size={20} fill="currentColor" />
                 </button>
               </div>

               {/* Volume Control */}
               <div className="flex items-center gap-3 text-cyan-600/70 bg-black/30 p-3 rounded-xl mt-2 border border-cyan-900/30">
                 <VolumeX size={14} />
                 <input 
                   type="range" 
                   min="0" max="1" step="0.05"
                   value={volume}
                   onChange={(e) => setVolume(parseFloat(e.target.value))}
                   className="w-full h-1 bg-cyan-950/50 rounded-lg appearance-none cursor-pointer accent-fuchsia-500"
                   style={{
                     background: `linear-gradient(to right, #d946ef ${volume * 100}%, #083344 ${volume * 100}%)`
                   }}
                 />
                 <Volume2 size={14} />
               </div>
            </div>
          </div>

        </div>
      </div>

      <audio 
        ref={audioRef}
        src={TRACKS[currentTrack].src}
        onEnded={onTrackEnded}
        preload="auto"
      />
    </div>
  );
}

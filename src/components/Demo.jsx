import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, SkipBack, SkipForward, Pause, ListMusic, MessageSquare, Music2, Heart, Battery, Wifi, Signal, Users } from "lucide-react";

const songs = [
  {
    title: "Not Like Us",
    artist: "Kendrick Lamar",
    img: "https://i.ytimg.com/vi/H58vbez_m4E/hqdefault.jpg",
  },
  {
    title: "Rap God",
    artist: "Eminem",
    img: "https://i.ytimg.com/vi/XbGs_qK2PQA/hqdefault.jpg",
  },
  {
    title: "Summertime Sadness",
    artist: "Lana Del Rey",
    img: "https://i.ytimg.com/vi/TdrL3QxjyVw/hqdefault.jpg",
  },
  {
    title: "Starboy",
    artist: "The Weeknd",
    img: "https://i.ytimg.com/vi/34Na4j8AVgA/hqdefault.jpg",
  },
];

const reactions = ["🔥", "❤️", "🎉", "😂", "👋"];

export default function Demo() {
  const [queue, setQueue] = useState(songs);
  const [reaction, setReaction] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPlaying) return;
      
      const random = Math.random();

      if (random < 0.4) {
        const newSong = songs[Math.floor(Math.random() * songs.length)];
        setQueue((q) => [...q.slice(1), { ...newSong, id: Math.random() }]);
      } else {
        setReaction(reactions[Math.floor(Math.random() * reactions.length)]);
        setTimeout(() => setReaction(null), 2000);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <section id="demo" className="px-6 py-32 relative overflow-hidden">
        {/* Background Decorative Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/5 blur-[120px] rounded-full -z-10"></div>

      <div className="max-w-4xl mx-auto text-center mb-20">
        <h2 className="text-4xl md:text-5xl font-heading font-black mb-6">
          The app you'll never <br /> want to close
        </h2>
        <p className="text-white/40 max-w-xl mx-auto font-medium">
          Experience the seamless synchronization. Watch how reactions flow and the queue updates in real-time for everyone in the room.
        </p>
      </div>

      <div className="flex justify-center relative">
        {/* Phone Frame */}
        <div className="relative w-[340px] h-[700px] rounded-[3rem] border-[8px] border-white/10 bg-[#0B0E14] shadow-[0_0_80px_rgba(168,85,247,0.15)] overflow-hidden">
          
          {/* Status Bar */}
          <div className="flex justify-between items-center px-8 py-4 text-[10px] font-bold text-white/40">
            <span>9:41</span>
            <div className="flex items-center gap-1.5">
                <Signal size={10} />
                <Wifi size={10} />
                <Battery size={10} />
            </div>
          </div>

          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-white/10 rounded-b-2xl"></div>

          {/* App Content */}
          <div className="p-4 h-full flex flex-col">
            
            {/* Player Card */}
            <div className="relative bg-white/5 rounded-3xl p-4 border border-white/10 group mb-6">
              <div className="absolute inset-0 bg-linear-to-b from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl"></div>
              
              <div className="relative">
                <img
                  src={queue[0]?.img || "https://i.ytimg.com/vi/H58vbez_m4E/maxresdefault.jpg"}
                  className="rounded-2xl w-full h-44 object-cover shadow-lg"
                />
                
                <div className="mt-4">
                  <h3 className="font-bold text-lg truncate">{queue[0]?.title}</h3>
                  <p className="text-white/40 text-xs font-semibold">{queue[0]?.artist}</p>
                </div>

                {/* Progress Bar Mock */}
                <div className="mt-4 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: ["0%", "100%"] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="h-full bg-linear-to-r from-purple-500 to-blue-500"
                  />
                </div>

                <div className="flex justify-between items-center mt-6 px-4">
                  <SkipBack size={20} className="text-white/30 hover:text-white cursor-pointer transition" />
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-14 h-14 bg-white text-black rounded-full flex items-center justify-center shadow-xl"
                  >
                    {isPlaying ? <Pause fill="black" size={24} /> : <Play fill="black" size={24} />}
                  </motion.button>
                  <SkipForward size={20} className="text-white/30 hover:text-white cursor-pointer transition" />
                </div>
              </div>
            </div>

            {/* Reactions Bar */}
            <div className="flex justify-around bg-white/5 p-2 rounded-2xl border border-white/5 mb-6">
              {reactions.map((r, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.8, y: -5 }}
                  className="text-xl hover:bg-white/5 p-2 rounded-xl transition"
                >
                  {r}
                </motion.button>
              ))}
            </div>

            {/* Floating reaction */}
            <AnimatePresence>
              {reaction && (
                <motion.div
                  initial={{ opacity: 0, y: 40, scale: 0.5, rotate: -10 }}
                  animate={{ opacity: 1, y: -60, scale: 1.5, rotate: 10 }}
                  exit={{ opacity: 0, scale: 2, y: -120 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 text-5xl z-50 pointer-events-none drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]"
                >
                  {reaction}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Queue Section */}
            <div className="flex-1 overflow-hidden">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-white/30">Up Next</span>
                <Heart size={12} className="text-white/20" />
              </div>
              
              <div className="space-y-2 overflow-hidden">
                <AnimatePresence mode="popLayout">
                  {queue.slice(1).map((song, i) => (
                    <motion.div
                      key={song.id || song.title + i}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                      transition={{ type: "spring", damping: 20, stiffness: 100 }}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition group cursor-pointer"
                    >
                      <img
                        src={song.img}
                        className="w-11 h-11 rounded-xl object-cover shadow-sm group-hover:scale-105 transition"
                      />
                      <div className="flex-1 overflow-hidden">
                        <p className="text-xs font-bold truncate">{song.title}</p>
                        <p className="text-[10px] text-white/40 font-medium truncate">{song.artist}</p>
                      </div>
                      <span className="text-white/20 font-bold group-hover:text-purple-400 transition">⋮</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Nav Mock */}
            <div className="mt-auto -mx-4 px-8 py-6 bg-white/5 backdrop-blur-md border-t border-white/5 flex justify-between items-center rounded-t-3xl">
              <div className="flex flex-col items-center gap-1 text-purple-400">
                <ListMusic size={18} strokeWidth={2.5} />
                <span className="text-[9px] font-black uppercase tracking-tight">Queue</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-white/30 hover:text-white transition">
                <Music2 size={18} />
                <span className="text-[9px] font-black uppercase tracking-tight">Lyrics</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-white/30 hover:text-white transition">
                <MessageSquare size={18} />
                <span className="text-[9px] font-black uppercase tracking-tight">Chat</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating UI Badges */}
        <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-20 left-4 lg:left-40 lg:-translate-x-1/2 glass p-4 rounded-2xl hidden md:block"
        >
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                    <Users size={16} />
                </div>
                <div>
                    <p className="text-xs font-bold">12 Active</p>
                    <p className="text-[10px] text-white/40">In this room</p>
                </div>
            </div>
        </motion.div>

      </div>
    </section>
  );
}
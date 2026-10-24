import { motion } from "framer-motion";
import { Play, Users, Globe } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative pt-44 pb-32 px-6 text-center overflow-hidden">
      {/* Dynamic Animated Blobs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[600px] pointer-events-none -z-10">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.4, 0.3],
            x: [0, 50, 0],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[20%] w-[400px] h-[400px] bg-purple-600/30 blur-[100px] rounded-full"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.3, 0.2],
            x: [0, -50, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-blue-600/20 blur-[100px] rounded-full"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-white/10 text-xs font-bold tracking-wider uppercase mb-8"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
        </span>
        Live Synchronized Experiences
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="text-5xl md:text-8xl font-heading font-black leading-[0.95] tracking-tight mb-8"
      >
        Listen Together <br className="hidden md:block" />
        <span className="text-gradient">in Perfect Sync</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="mt-6 text-white/50 max-w-2xl mx-auto text-lg md:text-xl font-medium leading-relaxed"
      >
        Sync Music lets you create shared music experiences with friends.
        Real-time queues, voting, chat, and lyrics—all synced in one vibe.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="mt-12 flex flex-col md:flex-row justify-center items-center gap-6"
      >
        <a
          href="https://play.google.com/store/apps/details?id=com.eb.sync_music"
          target="_blank"
          className="group relative flex items-center gap-3 bg-white text-black px-8 py-4 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-purple-500/10"
        >
          <div className="absolute -inset-0.5 bg-linear-to-r from-purple-500 to-blue-500 rounded-2xl blur opacity-20 group-hover:opacity-50 transition duration-300"></div>
          <Play fill="currentColor" size={20} />
          <span>Get it on Play Store</span>
        </a>

        <div className="flex -space-x-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-12 h-12 rounded-full border-4 border-[#0B0E14] bg-white/10 flex items-center justify-center overflow-hidden">
              <img src={`https://i.pravatar.cc/150?u=${i + 10}`} alt="User" />
            </div>
          ))}
          <div className="w-12 h-12 rounded-full border-4 border-[#0B0E14] bg-white/5 backdrop-blur flex items-center justify-center text-xs font-bold">
            +1k
          </div>
        </div>
        <p className="text-white/40 text-sm font-medium">Joined the sync circle</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="mt-20 flex justify-center gap-12 text-white/30"
      >
        <div className="flex items-center gap-2 grayscale hover:grayscale-0 transition cursor-default">
          <Globe size={18} />
          <span className="text-sm font-bold tracking-widest uppercase">Global Access</span>
        </div>
        <div className="flex items-center gap-2 grayscale hover:grayscale-0 transition cursor-default">
          <Users size={18} />
          <span className="text-sm font-bold tracking-widest uppercase">Shared Vibe</span>
        </div>
      </motion.div>
    </section>
  );
}
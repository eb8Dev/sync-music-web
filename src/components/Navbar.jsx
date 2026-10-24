import { Download } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="fixed w-full z-[100] backdrop-blur-xl bg-[#0B0E14]/80 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 bg-[#09052B] rounded-xl flex items-center justify-center p-2 group-hover:scale-110 transition-transform duration-300">
            <img src="/logo.png" className="w-full h-full" />
          </div>
          <span className="font-heading font-bold text-xl tracking-tight bg-linear-to-r from-white to-white/70 bg-clip-text text-transparent group-hover:to-purple-400 transition-all duration-300">
            Sync Music
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#demo" className="hover:text-white transition">Demo</a>
          <a href="#how-it-works" className="hover:text-white transition">How it Works</a>
        </div>

        <a
          href="https://play.google.com/store/apps/details?id=com.eb.sync_music"
          target="_blank"
          className="flex items-center gap-2 bg-white text-black px-5 py-2.5 rounded-full text-sm font-bold hover:scale-105 active:scale-95 transition shadow-[0_0_20px_rgba(255,255,255,0.2)]"
        >
          <Download size={16} strokeWidth={3} />
          Download
        </a>
      </div>
    </nav>
  );
}
import { Mail } from "lucide-react";

// Professional SVG Icon components to replace deprecated Lucide brand icons
const XIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
);

const InstagramIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
);

const GithubIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.28 1.15-.28 2.35 0 3.5-.73 1.02-1.08 2.25-1 3.5 0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
);

export default function Footer() {
    return (
        <footer className="border-t border-white/5 pt-20 pb-12 px-6">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
                <div className="max-w-xs">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-[#09052B] rounded-xl flex items-center justify-center p-2">
                            <img src="/logo.png" className="w-full h-full" />
                        </div>
                        <span className="font-heading font-black text-xl tracking-tight uppercase">Sync Music</span>
                    </div>
                    <p className="text-white/30 text-sm leading-relaxed font-medium mb-8">
                        Elevating shared music experiences with real-time synchronization. Your music, your people, one vibe.
                    </p>
                    <div className="flex gap-4">
                        <a href="https://x.com/sync_music" target="_blank" className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-white/40 hover:text-white hover:bg-white/10 transition">
                            <XIcon />
                        </a>
                        <a href="https://instagram.com/sync_music" target="_blank" className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-white/40 hover:text-white hover:bg-white/10 transition">
                            <InstagramIcon />
                        </a>
                        <a href="https://github.com/eb8dev/sync_music" target="_blank" className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-white/40 hover:text-white hover:bg-white/10 transition">
                            <GithubIcon />
                        </a>
                        <a href="mailto:contact.syncmusic@gmail.com" className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-white/40 hover:text-white hover:bg-white/10 transition">
                            <Mail size={18} />
                        </a>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-16 md:gap-24">
                    <div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6">Product</h4>
                        <ul className="space-y-4 text-sm font-bold">
                            <li><a href="#features" className="text-white/40 hover:text-purple-400 transition">Features</a></li>
                            <li><a href="#demo" className="text-white/40 hover:text-purple-400 transition">Demo</a></li>
                            <li><a href="https://play.google.com/store/apps/details?id=com.eb.sync_music" className="text-white/40 hover:text-purple-400 transition">Download</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6">Support</h4>
                        <ul className="space-y-4 text-sm font-bold">
                            <li><a href="#" className="text-white/40 hover:text-purple-400 transition">Privacy Policy</a></li>
                            <li><a href="#" className="text-white/40 hover:text-purple-400 transition">Terms of Service</a></li>
                            <li><a href="#" className="text-white/40 hover:text-purple-400 transition">Contact Us</a></li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 pt-12 border-t border-white/5">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">
                    © {new Date().getFullYear()} Sync Music • All Rights Reserved
                </p>
                <div className="flex items-center gap-6">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/10">Made for the love of music</span>
                </div>
            </div>
        </footer>
    );
}
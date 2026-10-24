import { motion } from "framer-motion";
import { Download, Sparkles } from "lucide-react";

export default function CTA() {
    return (
        <section className="px-6 py-40 text-center relative overflow-hidden">
            {/* Background Decorative Rings */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full -z-10 animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/10 rounded-full -z-10"></div>

            <div className="absolute inset-0 bg-linear-to-b from-transparent via-purple-500/5 to-transparent blur-3xl -z-10"></div>

            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    className="w-20 h-20 bg-linear-to-br from-purple-500 to-blue-500 rounded-3xl mx-auto mb-10 flex items-center justify-center p-5 shadow-[0_0_50px_rgba(168,85,247,0.3)]"
                >
                    <Sparkles className="text-white" size={40} />
                </motion.div>

                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-5xl md:text-7xl font-heading font-black mb-10 leading-tight"
                >
                    Ready to <span className="text-gradient">sync up?</span>
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="text-white/40 max-w-xl mx-auto mb-12 text-lg font-medium leading-relaxed"
                >
                    Join hundreds of users who are already hosting their shared music experiences.
                    Download Sync Music for Android and start the vibe today.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="flex flex-col items-center gap-6"
                >
                    <div className="flex flex-col md:flex-row items-center gap-4">
                      <a
                          href="https://play.google.com/store/apps/details?id=com.eb.sync_music"
                          target="_blank"
                          className="group relative flex items-center gap-3 bg-white text-black px-10 py-5 rounded-3xl font-black text-lg transition-all hover:scale-105 active:scale-95 shadow-[0_0_60px_rgba(255,255,255,0.2)]"
                      >
                          <div className="absolute -inset-1 bg-linear-to-r from-purple-500 to-blue-500 rounded-4xl blur opacity-0 group-hover:opacity-40 transition duration-500"></div>
                          <Download fill="black" size={24} />
                          <span>Download for Android</span>
                      </a>
                      
                      <div className="px-8 py-5 rounded-3xl border border-white/10 glass text-white/40 font-black text-lg cursor-default">
                        iOS Coming Soon
                      </div>
                    </div>

                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">
                        Free to use • No account required
                    </p>
                </motion.div>
            </div>
        </section>
    );
}
import { motion } from "framer-motion";
import { ListMusic, Vote, MessageCircle, Music2, ShieldCheck, QrCode } from "lucide-react";

const features = [
  {
    title: "Shared YouTube Queue",
    description: "Collaborative queue where everyone can add their favorite tracks from YouTube.",
    icon: ListMusic,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    title: "Vote to Skip",
    description: "Democratic music control. If the vibe isn't right, the majority wins.",
    icon: Vote,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Live Room Chat",
    description: "Chat with everyone in the room. Share thoughts, request songs, and more.",
    icon: MessageCircle,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    title: "Real-time Lyrics",
    description: "Sing along with perfectly synced lyrics for every song in the queue.",
    icon: Music2,
    color: "text-pink-400",
    bg: "bg-pink-500/10",
  },
  {
    title: "Host Controls",
    description: "Advanced moderation for the host. Keep the party safe and organized.",
    icon: ShieldCheck,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    title: "Instant Join",
    description: "Share a link or show a QR code. Getting friends in is faster than ever.",
    icon: QrCode,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
];

export default function Features() {
  return (
    <section id="features" className="px-6 py-32 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-24">
            <motion.span 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-purple-500 font-black uppercase tracking-[0.2em] text-xs mb-4 block"
            >
                Core Features
            </motion.span>
          <h2 className="text-4xl md:text-6xl font-heading font-black">
            Everything you need to <br className="hidden md:block" />
            <span className="text-white/30">control the vibe</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[2rem] glass glass-hover group"
            >
              <div className={`w-14 h-14 ${f.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <f.icon className={f.color} size={28} />
              </div>
              <h3 className="text-xl font-heading font-bold mb-4 group-hover:text-purple-400 transition-colors">
                {f.title}
              </h3>
              <p className="text-white/40 leading-relaxed font-medium">
                {f.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
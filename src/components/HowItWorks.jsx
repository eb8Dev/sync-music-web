// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

const steps = [
  "Create a party",
  "Invite friends instantly",
  "Control music together",
];

export default function HowItWorks() {
  return (
    <section className="px-6 py-24 bg-[#1E2433]/20">
      <h2 className="text-3xl text-center mb-16 font-semibold">
        Simple. Fast. Social.
      </h2>

      <div className="flex flex-col md:flex-row justify-center gap-10">
        {steps.map((step, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.2 }}
            className="text-center"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-linear-to-r from-purple-500 to-blue-500 flex items-center justify-center text-xl font-bold">
              {i + 1}
            </div>
            <p className="mt-4 text-white/70">{step}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
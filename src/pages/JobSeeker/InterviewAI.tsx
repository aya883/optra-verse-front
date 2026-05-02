import { motion } from "framer-motion";
import { Mic, Sparkles, Clock } from "lucide-react";
import TanitSymbol from "@/components/ui/TanitSymbol";

export default function InterviewAI() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-lg w-full text-center space-y-8"
      >
        {/* Tanit symbol decorative */}
        <div className="flex justify-center">
          <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center shadow-lg">
            <TanitSymbol className="w-14 h-14 text-primary" />
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-foreground mb-3">Interview AI</h1>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            <Clock className="w-4 h-4" />
            Coming Soon
          </div>
          <p className="text-muted-foreground leading-relaxed">
            AI-powered mock interview sessions are being forged in the fires of Carthage.
            Practice with realistic scenarios, receive instant feedback, and sharpen your
            interview skills before the real challenge.
          </p>
        </div>

        {/* Feature previews */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          {[
            { icon: Mic,      title: "Live Sessions",       desc: "Real-time AI interviewer with voice support" },
            { icon: Sparkles, title: "Smart Feedback",      desc: "Instant scoring on your answers and delivery" },
            { icon: Clock,    title: "Timed Scenarios",     desc: "Industry-specific timed interview formats" },
            { icon: TanitSymbol, title: "Progress Tracking", desc: "Track improvement across practice sessions" },
          ].map((item) => (
            <div key={item.title} className="p-4 rounded-xl border border-border bg-card/60 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <item.icon className="w-4 h-4 text-primary" />
                <span className="font-semibold text-sm text-foreground">{item.title}</span>
              </div>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Carthaginian mosaic divider */}
        <div className="tanit-divider text-muted-foreground/40 text-xs tracking-widest uppercase">
          The Oracle prepares
        </div>
      </motion.div>
    </div>
  );
}

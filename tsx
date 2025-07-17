import { motion } from "framer-motion";
import { AuthButton } from "@/components/auth/AuthButton";
import { Button } from "@/components/ui/button";
import { 
  Play, 
  Clock, 
  Target, 
  Users, 
  Brain, 
  Trophy,
  Star,
  CheckCircle,
  Zap,
  TrendingUp
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white">
      {/* Netflix-style Header */}
      <motion.header 
        className="w-full py-4 px-6 flex justify-between items-center relative z-50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center space-x-2">
          <div className="text-red-600 text-3xl font-bold">PRODFLIX</div>
        </div>
        <AuthButton 
          trigger={
            <Button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded">
              Get Started
            </Button>
          }
        />
      </motion.header>

      {/* Hero Section */}
      <motion.section 
        className="relative h-screen flex items-center justify-center overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black z-10"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3')] bg-cover bg-center opacity-30"></div>
        
        <div className="relative z-20 text-center max-w-4xl mx-auto px-6">
          <motion.h1 
            className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Binge Your Productivity
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl mb-8 text-gray-300"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            The Netflix of productivity. Gamified focus sessions, AI-powered insights, 
            and collaborative workspaces that make deep work addictive.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <AuthButton 
              trigger={
                <Button className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg rounded-md flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  Start Binge-Working
                </Button>
              }
            />
            <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg rounded-md">
              Watch Demo
            </Button>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section - Netflix Style Cards */}
      <motion.section 
        className="py-20 px-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            Your Productivity, <span className="text-red-500">Reimagined</span>
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Clock className="w-8 h-8" />,
                title: "Binge-Work Mode",
                description: "Pomodoro sessions with Netflix-style transitions. Skip intro, auto-play next session, and earn watch credits.",
                color: "from-red-500 to-pink-500"
              },
              {
                icon: <Brain className="w-8 h-8" />,
                title: "AI-Powered Insights",
                description: "Get personalized task suggestions, productivity wrap-ups, and smart break reminders powered by OpenAI.",
                color: "from-blue-500 to-cyan-500"
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: "Focus Rooms",
                description: "Join collaborative workspaces with real-time status updates, emoji reactions, and shared goals.",
                color: "from-green-500 to-emerald-500"
              },
              {
                icon: <Target className="w-8 h-8" />,
                title: "My List",
                description: "Curated task carousel with smart prioritization. Pin your favorites and get AI-suggested subtasks.",
                color: "from-purple-500 to-violet-500"
              },
              {
                icon: <Trophy className="w-8 h-8" />,
                title: "Gamification",
                description: "Earn badges, maintain streaks, level up, and unlock rewards for consistent deep work sessions.",
                color: "from-yellow-500 to-orange-500"
              },
              {
                icon: <TrendingUp className="w-8 h-8" />,
                title: "Analytics Dashboard",
                description: "Beautiful charts showing your productivity trends, focus patterns, and achievement progress.",
                color: "from-indigo-500 to-blue-500"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="bg-gray-900 rounded-lg p-6 hover:bg-gray-800 transition-all duration-300 border border-gray-800 hover:border-gray-700"
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
              >
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Stats Section */}
      <motion.section 
        className="py-20 px-6 bg-gray-900"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-12">Join the Productivity Revolution</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { number: "10M+", label: "Focus Minutes Completed" },
              { number: "50K+", label: "Tasks Accomplished" },
              { number: "95%", label: "Users Report Better Focus" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <div className="text-5xl font-bold text-red-500 mb-2">{stat.number}</div>
                <div className="text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section 
        className="py-20 px-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Binge Your Way to Success?
          </h2>
          <p className="text-xl text-gray-400 mb-8">
            Join thousands of professionals who've transformed their productivity with Prodflix.
          </p>
          <AuthButton 
            trigger={
              <Button className="bg-red-600 hover:bg-red-700 text-white px-12 py-4 text-xl rounded-md">
                Start Your Free Trial
              </Button>
            }
          />
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-red-600 text-2xl font-bold mb-4">PRODFLIX</div>
          <p className="text-gray-400">© 2024 Prodflix. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
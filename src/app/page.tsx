import Link from "next/link";
import { TrendingUp, ArrowRight, CheckCircle, PieChart, Shield, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">FinTrack Pro</span>
            </div>
            <div className="hidden md:flex space-x-8 items-center">
              <Link href="#features" className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors">Features</Link>
              <Link href="#pricing" className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors">Pricing</Link>
              <Link href="/login" className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors font-medium">Login</Link>
              <Link href="/register" className="bg-indigo-600 text-white px-5 py-2.5 rounded-full hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-indigo-50/50 dark:bg-indigo-900/10 rounded-full blur-3xl -z-10" />
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            <span>Version 2.0 is now live</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">
            Take Control of Your <span className="text-indigo-600">Financial Future</span>
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Beautifully simple, professional-grade expense tracking to help you save more, spend wiser, and achieve your financial goals with ease.
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/register" className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/30">
              <span>Start Free Trial</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#features" className="flex items-center justify-center space-x-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 px-8 py-4 rounded-full text-lg font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
              Watch Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Everything you need to succeed</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">
              Powerful features designed to give you a 360-degree view of your personal finances.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: PieChart, title: "Smart Analytics", desc: "Visualize your spending patterns with beautiful, interactive charts and reports." },
              { icon: Shield, title: "Bank-Level Security", desc: "Your data is encrypted and protected with industry-standard security protocols." },
              { icon: Zap, title: "Real-time Sync", desc: "Access your financial data from any device, anytime. Everything stays perfectly in sync." }
            ].map((feature, i) => (
              <div key={i} className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-shadow group">
                <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-10">Trusted by 50,000+ individuals worldwide</p>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-50 grayscale">
            <div className="text-2xl font-bold text-slate-900 dark:text-white italic">Fortune</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white italic">Forbes</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white italic">TechCrunch</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white italic">Wired</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto bg-indigo-600 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-900/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 relative z-10">Ready to master your money?</h2>
          <p className="text-indigo-100 text-lg mb-10 relative z-10 max-w-xl mx-auto opacity-90">
            Join thousands of others who are already using FinTrack Pro to build better financial habits.
          </p>
          <Link href="/register" className="inline-flex items-center space-x-2 bg-white text-indigo-600 px-10 py-4 rounded-full text-lg font-bold hover:bg-slate-50 transition-all shadow-xl relative z-10">
            <span>Get Started for Free</span>
            <CheckCircle className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <TrendingUp className="text-indigo-600 w-6 h-6" />
            <span className="text-xl font-bold text-slate-900 dark:text-white">FinTrack Pro</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            © 2026 FinTrack Pro. All rights reserved. Made with ❤️ for your wallet.
          </p>
          <div className="flex space-x-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            <Link href="#" className="hover:text-indigo-600 transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-indigo-600 transition-colors">Terms</Link>
            <Link href="#" className="hover:text-indigo-600 transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

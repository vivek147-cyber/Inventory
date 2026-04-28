import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, BarChart3, Clock, ShieldCheck, ShoppingCart } from 'lucide-react'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/inventory')
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F7F5F2]">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 md:px-12 bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-[#E2DDD8]">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 flex items-center justify-center bg-[#E8660A] text-white rounded-xl font-black text-xl shadow-md">
            SL
          </div>
          <span className="text-xl font-bold text-[#1A1714]">SupplyLink</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#6B6560]">
          <Link href="#features" className="hover:text-[#E8660A] transition-colors">Features</Link>
          <Link href="#about" className="hover:text-[#E8660A] transition-colors">About</Link>
          <Link href="/login" className="bg-[#E8660A] text-white px-6 py-2.5 rounded-full hover:bg-[#D45D09] transition-all shadow-lg shadow-[#E8660A]/20">
            Login
          </Link>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-16 pb-24 md:pt-24 md:pb-32 px-6 overflow-hidden">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div className="relative z-10 text-center md:text-left space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FDF0E8] border border-[#F5C49A] text-[#E8660A] text-sm font-semibold mb-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E8660A] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E8660A]"></span>
                </span>
                Trusted by 500+ Indian Shop Owners
              </div>
              <h1 className="text-5xl md:text-7xl font-black tracking-tight text-[#1A1714] leading-[1.1]">
                Apni Dukan, <br />
                <span className="text-[#E8660A]">Apna Control.</span>
              </h1>
              <p className="text-xl text-[#6B6560] max-w-lg leading-relaxed">
                Smart inventory management tailored for local businesses. Track stock, log sales, and manage deliveries all in one premium app.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/login" className="h-14 px-8 bg-[#E8660A] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-105 transition-transform shadow-xl shadow-[#E8660A]/30">
                  Start Managing Now <ArrowRight className="h-5 w-5" />
                </Link>
                <Link href="#features" className="h-14 px-8 bg-white border border-[#E2DDD8] text-[#1A1714] rounded-2xl font-bold flex items-center justify-center hover:bg-[#F7F5F2] transition-colors">
                  View Features
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#E8660A] opacity-5 blur-[120px] rounded-full"></div>
              <div className="relative rounded-[2.5rem] overflow-hidden shadow-[0_32px_64px_-16px_rgba(232,102,10,0.2)] border-8 border-white p-2 bg-white">
                <Image 
                  src="/dashboard-preview.png" 
                  alt="SupplyLink Dashboard Preview" 
                  width={1200}
                  height={800}
                  className="rounded-[2rem] w-full h-auto"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
              <h2 className="text-4xl font-black text-[#1A1714]">Built for Speed. Designed for Ease.</h2>
              <p className="text-[#6B6560]">Powerful features that actually make your life easier, not more complicated.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<BarChart3 />}
                title="Inventory Tracking"
                description="Real-time stock monitoring with low-stock alerts to ensure you never run out."
              />
              <FeatureCard 
                icon={<ShoppingCart />}
                title="Quick Sales"
                description="Record multi-item transactions in seconds with our optimized cart interface."
              />
              <FeatureCard 
                icon={<Clock />}
                title="Delivery Logs"
                description="Sync stock updates automatically with delivery history and bill photo support."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 border-t border-[#E2DDD8] bg-white text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="h-8 w-8 bg-[#E8660A] text-white rounded-lg flex items-center justify-center font-bold text-sm">SL</div>
          <span className="font-bold">SupplyLink</span>
        </div>
        <p className="text-sm text-[#9B9590]">© 2024 SupplyLink. Made with ❤️ for retail owners.</p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-[2rem] bg-[#F7F5F2] border border-[#E2DDD8] hover:border-[#E8660A] transition-all group">
      <div className="h-14 w-14 rounded-2xl bg-white flex items-center justify-center mb-6 text-[#E8660A] shadow-sm transform group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-[#1A1714] mb-3">{title}</h3>
      <p className="text-[#6B6560] leading-relaxed">{description}</p>
    </div>
  )
}

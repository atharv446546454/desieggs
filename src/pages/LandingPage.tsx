import { Link } from "react-router-dom";
import { Store, Shield, ArrowRight, Truck, Calendar, BarChart3, Users } from "lucide-react";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <img src="/DESI_EGGS_.PNG" alt="Desi Eggs Logo" className="w-10 h-10 rounded-xl object-contain" />
          <span className="text-lg font-bold text-slate-900">Desi Eggs</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Features</a>
          <a href="#how" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">How it works</a>
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Sign in</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-12 md:pt-20 pb-16 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-6">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-xs font-semibold text-amber-700">Egg Distribution Management System</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.1] tracking-tight">
              Manage egg orders
              <br />
              <span className="text-amber-500">without the chaos</span>
            </h1>
            <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-lg">
              Replace WhatsApp and phone calls with a centralized platform. Vendors submit orders, you manage deliveries — all in one place.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                to="/login?role=vendor"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-all hover:shadow-lg group"
              >
                <Store className="w-5 h-5" />
                Vendor Login
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/login?role=owner"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold hover:bg-slate-50 transition-all"
              >
                <Shield className="w-5 h-5" />
                Owner Login
              </Link>
            </div>
            <p className="mt-4 text-sm text-slate-400">
              New vendor? <Link to="/register" className="text-slate-900 font-semibold underline underline-offset-2">Create an account</Link>
            </p>
          </div>

          {/* Hero visual */}
          <div className="hidden md:block">
            <div className="relative">
              <div className="absolute -top-6 -left-6 w-72 h-72 bg-amber-200/40 rounded-full blur-3xl" />
              <div className="absolute -bottom-6 -right-6 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl" />
              <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Today's Overview</p>
                    <p className="text-xs text-slate-500">Live order tracking</p>
                  </div>
                  <img src="/DESI_EGGS_.PNG" alt="Desi Eggs Logo" className="w-8 h-8 rounded-lg object-contain" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 rounded-xl p-4">
                    <p className="text-2xl font-bold text-slate-900">24</p>
                    <p className="text-xs text-slate-500 mt-0.5">Today's Orders</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4">
                    <p className="text-2xl font-bold text-slate-900">312</p>
                    <p className="text-xs text-slate-500 mt-0.5">Total Dozens</p>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-4">
                    <p className="text-2xl font-bold text-emerald-600">18</p>
                    <p className="text-xs text-slate-500 mt-0.5">Delivered</p>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-4">
                    <p className="text-2xl font-bold text-amber-600">6</p>
                    <p className="text-xs text-slate-500 mt-0.5">Pending</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {[
                    { name: "Fresh Mart", dozens: "36 dz", status: "Packed", color: "bg-violet-100 text-violet-700" },
                    { name: "Daily Eggs", dozens: "24 dz", status: "Delivered", color: "bg-emerald-100 text-emerald-700" },
                  ].map((o) => (
                    <div key={o.name} className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                          {o.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900">{o.name}</p>
                          <p className="text-xs text-slate-500">{o.dozens}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${o.color}`}>{o.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Everything you need to run distribution</h2>
            <p className="mt-3 text-slate-600 max-w-xl mx-auto">From order placement to delivery tracking, all in one platform.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Store, title: "Vendor Ordering", desc: "Vendors place orders in dozens, set delivery times, and add notes — no more missed WhatsApp messages." },
              { icon: Calendar, title: "Delivery Calendar", desc: "See all scheduled orders in a monthly calendar view. Plan deliveries efficiently by date." },
              { icon: Truck, title: "Status Tracking", desc: "Track orders from pending to delivered. Vendors see updates in real-time." },
              { icon: Users, title: "Vendor Management", desc: "View all vendors, their addresses, and order history in one organized dashboard." },
              { icon: BarChart3, title: "Analytics", desc: "Daily, weekly, and monthly insights. Track total dozens, eggs, and most active vendors." },
              { icon: Shield, title: "Role-Based Access", desc: "Vendors see only their data. Owners see everything. Secure and isolated by design." },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-amber-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">How it works</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Register", desc: "Vendors create an account with business details." },
              { step: "02", title: "Place Orders", desc: "Vendors submit egg requirements in dozens." },
              { step: "03", title: "Manage", desc: "Owner tracks and updates order statuses." },
              { step: "04", title: "Deliver", desc: "Vendors see real-time status updates." },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-4 font-bold text-sm">
                  {s.step}
                </div>
                <h3 className="font-semibold text-slate-900 mb-1">{s.title}</h3>
                <p className="text-sm text-slate-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto bg-slate-900 rounded-3xl p-10 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Ready to get started?</h2>
          <p className="mt-4 text-slate-400 max-w-lg mx-auto">Join the platform and streamline your egg distribution business today.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 text-white font-semibold hover:bg-amber-600 transition-all">
              <Store className="w-5 h-5" />
              Register as Vendor
            </Link>
            <Link to="/login?role=owner" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/20 transition-all border border-white/20">
              <Shield className="w-5 h-5" />
              Owner Login
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-slate-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/DESI_EGGS_.PNG" alt="Desi Eggs Logo" className="w-8 h-8 rounded-lg object-contain" />
            <span className="font-bold text-slate-900">Desi Eggs</span>
          </div>
          <p className="text-sm text-slate-500">Egg Distribution Management System</p>
        </div>
      </footer>
    </div>
  );
}

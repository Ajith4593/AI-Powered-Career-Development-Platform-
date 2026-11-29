import { useState } from 'react';
import {
  MapPin,
  ChevronDown,
  Search,
  Home,
  Compass,
  ShoppingBag,
  User,
  Flame,
  Star,
  Clock,
  Plus,
  Utensils,
  ShoppingCart,
  Coffee,
  Pizza,
  Salad,
  Zap,
} from 'lucide-react';

interface StyleProfile {
  id: string;
  title: string;
  subtitle: string;
  fontFamily: string;
  viewportBg: string;
  headerText: string;
  subText: string;
  cardBg: string;
  cardBorder: string;
  searchBg: string;
  searchText: string;
  navBg: string;
  navBorder: string;
  badgeStyle: string;
  categoryLayout: 'grid' | 'scroll';
  isDark?: boolean;
  isNextGen?: boolean;
  isGradient?: boolean;
  isCommerce?: boolean;
  isMinimal?: boolean;
}

const PROFILES: StyleProfile[] = [
  {
    id: 'premium-orange',
    title: '1. PREMIUM ORANGE',
    subtitle: 'White #FFFFFF • Plus Jakarta Sans • 16-24px Radius',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    viewportBg: '#FFFFFF',
    headerText: '#111827',
    subText: '#6B7280',
    cardBg: '#FFFFFF',
    cardBorder: '1px solid #F3F4F6',
    searchBg: '#F9FAFB',
    searchText: '#111827',
    navBg: '#FFFFFF',
    navBorder: '1px solid #F3F4F6',
    badgeStyle: 'bg-[#F4511E] text-white',
    categoryLayout: 'grid',
  },
  {
    id: 'minimal-white',
    title: '2. MINIMAL WHITE',
    subtitle: 'Soft Gray #F8F8F8 • Inter 400 • Soft Shadows',
    fontFamily: "'Inter', sans-serif",
    viewportBg: '#F8F8F8',
    headerText: '#1F2937',
    subText: '#6B7280',
    cardBg: '#FFFFFF',
    cardBorder: '1px solid transparent',
    searchBg: '#FFFFFF',
    searchText: '#1F2937',
    navBg: '#FFFFFF',
    navBorder: '1px solid #EFEFEF',
    badgeStyle: 'bg-[#F4511E]/10 text-[#F4511E]',
    categoryLayout: 'scroll',
    isMinimal: true,
  },
  {
    id: 'bold-dark',
    title: '3. BOLD DARK',
    subtitle: 'Charcoal #121212 • Outfit • Gold #FFB84D & Glow',
    fontFamily: "'Outfit', sans-serif",
    viewportBg: '#121212',
    headerText: '#FFFFFF',
    subText: '#9CA3AF',
    cardBg: '#1A1A1A',
    cardBorder: '1px solid rgba(255,255,255,0.1)',
    searchBg: '#1A1A1A',
    searchText: '#FFFFFF',
    navBg: '#1A1A1A',
    navBorder: '1px solid rgba(255,255,255,0.1)',
    badgeStyle: 'bg-[#FFB84D] text-[#121212]',
    categoryLayout: 'scroll',
    isDark: true,
  },
  {
    id: 'modern-gradient',
    title: '4. MODERN GRADIENT',
    subtitle: 'Warm #FFF9F5 • Linear #F4511E→#FFB84D • Elevated Fab',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    viewportBg: '#FFF9F5',
    headerText: '#1F2937',
    subText: '#6B7280',
    cardBg: '#FFFFFF',
    cardBorder: '1px solid #FFEDD5',
    searchBg: '#FFFFFF',
    searchText: '#1F2937',
    navBg: '#FFFFFF',
    navBorder: '1px solid #FFEDD5',
    badgeStyle: 'bg-gradient-to-r from-[#F4511E] to-[#FFB84D] text-white',
    categoryLayout: 'scroll',
    isGradient: true,
  },
  {
    id: 'premium-commerce',
    title: '5. PREMIUM COMMERCE',
    subtitle: 'Structured #F5F5F5 • Navy #2C3E50 • Space Grotesk',
    fontFamily: "'Space Grotesk', sans-serif",
    viewportBg: '#F5F5F5',
    headerText: '#2C3E50',
    subText: '#64748B',
    cardBg: '#FFFFFF',
    cardBorder: '1px solid #E2E8F0',
    searchBg: '#FFFFFF',
    searchText: '#2C3E50',
    navBg: '#2C3E50',
    navBorder: '1px solid #1E293B',
    badgeStyle: 'bg-[#2C3E50] text-white',
    categoryLayout: 'grid',
    isCommerce: true,
  },
  {
    id: 'next-gen',
    title: '6. NEXT-GEN NEON',
    subtitle: 'Deep Black #0A0D10 • Cyan #00D9FF & #FF6B35 • Blur',
    fontFamily: "'Space Grotesk', sans-serif",
    viewportBg: '#0A0D10',
    headerText: '#FFFFFF',
    subText: '#94A3B8',
    cardBg: 'rgba(255,255,255,0.04)',
    cardBorder: '1px solid rgba(255,255,255,0.1)',
    searchBg: '#11161D',
    searchText: '#FFFFFF',
    navBg: 'rgba(17,22,29,0.85)',
    navBorder: '1px solid rgba(255,255,255,0.1)',
    badgeStyle: 'bg-[#00D9FF]/20 text-[#00D9FF] border border-[#00D9FF]/40',
    categoryLayout: 'scroll',
    isDark: true,
    isNextGen: true,
  },
];

const CATEGORIES = [
  { name: 'Burgers', icon: Utensils },
  { name: 'Pizza', icon: Pizza },
  { name: 'Grocery', icon: ShoppingCart },
  { name: 'Coffee', icon: Coffee },
  { name: 'Healthy', icon: Salad },
  { name: 'Express', icon: Zap },
];

const PRODUCTS = [
  {
    name: 'Ember Woodfire Kitchen',
    tags: 'Artisan Pizza • Italian',
    rating: '4.9',
    time: '18-25 min',
    price: '$14.50',
    status: 'HOT',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Seoul Street Bowls',
    tags: 'Korean • Rice & Ramen',
    rating: '4.8',
    time: '20-30 min',
    price: '$12.00',
    status: '4.8',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
  },
];

function MobileViewport({ profile }: { profile: StyleProfile }) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Home');

  return (
    <div className="flex flex-col items-center">
      {/* Viewport Label */}
      <div className="w-[375px] mb-3 px-1">
        <h2 className="text-white text-sm font-bold uppercase tracking-wider">{profile.title}</h2>
        <p className="text-slate-400 text-xs mt-0.5">{profile.subtitle}</p>
      </div>

      {/* 375x812px Mobile Viewport */}
      <div
        style={{
          width: 375,
          height: 812,
          backgroundColor: profile.viewportBg,
          fontFamily: profile.fontFamily,
          backgroundImage: profile.isNextGen
            ? 'radial-gradient(circle at 85% 10%, rgba(0,217,255,0.14), transparent 40%), radial-gradient(circle at 10% 35%, rgba(255,107,53,0.14), transparent 40%)'
            : undefined,
        }}
        className="relative rounded-[40px] overflow-hidden shadow-2xl border-[6px] border-slate-800 flex flex-col"
      >
        {/* App Header Section (pt: 56px, px: 20px) */}
        <header
          style={{
            paddingTop: 56,
            paddingLeft: 20,
            paddingRight: 20,
            backdropFilter: profile.isNextGen ? 'blur(20px)' : undefined,
            backgroundColor: profile.isNextGen ? 'rgba(255,255,255,0.05)' : undefined,
          }}
          className="pb-4 space-y-3.5 shrink-0"
        >
          <div className="flex items-center justify-between">
            <button className="flex items-center gap-1.5 text-left">
              <MapPin size={16} className="text-[#F4511E]" />
              <div>
                <p
                  style={{ color: profile.subText }}
                  className={`text-[10px] ${profile.isCommerce ? 'uppercase tracking-wider font-semibold' : ''}`}
                >
                  Deliver to
                </p>
                <div className="flex items-center gap-1">
                  <span
                    style={{ color: profile.headerText }}
                    className={`text-sm ${profile.isMinimal ? 'font-normal' : 'font-bold'}`}
                  >
                    Downtown, 4th Ave
                  </span>
                  <ChevronDown size={14} style={{ color: profile.subText }} />
                </div>
              </div>
            </button>

            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                profile.isNextGen
                  ? 'bg-white/10 text-[#00D9FF] border border-white/15'
                  : 'bg-[#F4511E] text-white'
              }`}
            >
              CC
            </div>
          </div>

          {/* Search Bar (with Next-Gen Neon Search special component) */}
          {profile.isNextGen ? (
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-[#FF6B35] to-[#00D9FF] rounded-2xl blur opacity-20" />
              <div className="relative flex items-center gap-2.5 bg-[#11161D] border border-white/10 rounded-2xl px-3.5 py-2.5">
                <Search size={16} className="text-[#00D9FF]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search food, grocery..."
                  className="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full"
                />
              </div>
            </div>
          ) : (
            <div
              style={{
                backgroundColor: profile.searchBg,
                border: profile.cardBorder,
                boxShadow: profile.isMinimal ? '0 4px 6px -1px rgba(0,0,0,0.08)' : undefined,
              }}
              className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5"
            >
              <Search size={16} className="text-[#F4511E]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search food, grocery..."
                style={{ color: profile.searchText }}
                className="bg-transparent text-xs placeholder-gray-400 focus:outline-none w-full"
              />
            </div>
          )}
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-24 space-y-5">
          {/* Glassmorphism Live Tracker for Next-Gen */}
          {profile.isNextGen && (
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              className="rounded-full px-3.5 py-2 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00D9FF] animate-pulse" />
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                  Live Order • 12 Mins Away
                </span>
              </div>
              <span className="text-[10px] text-[#FF6B35] font-bold">TRACK</span>
            </div>
          )}

          {/* Hero Horizontal Scroll (h: 144px-176px) */}
          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            <div
              style={{
                background: profile.isGradient
                  ? 'linear-gradient(135deg, #F4511E, #FFB84D)'
                  : profile.isDark
                  ? 'linear-gradient(135deg, #F4511E, #1A1A1A)'
                  : 'linear-gradient(135deg, #F4511E, #D9380A)',
                filter: profile.id === 'bold-dark' ? 'drop-shadow(0 0 15px #F4511E66)' : undefined,
              }}
              className="min-w-[285px] h-[156px] rounded-2xl p-4 text-white flex flex-col justify-between shrink-0 shadow-lg"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                  Flash Offer
                </span>
                <h3 className="text-lg font-bold mt-2 leading-tight">
                  30% Off First Order
                </h3>
                <p className="text-xs text-white/85 mt-0.5">Free express delivery today</p>
              </div>
              <button
                className={`self-start px-3.5 py-1.5 text-xs font-bold bg-white text-[#F4511E] ${
                  profile.isGradient ? 'rounded-[32px] shadow-md' : 'rounded-xl'
                }`}
              >
                Order Now
              </button>
            </div>

            <div
              style={{
                backgroundColor: profile.isDark ? '#1A1A1A' : '#1E232D',
                border: profile.cardBorder,
              }}
              className="min-w-[230px] h-[156px] rounded-2xl p-4 text-white flex flex-col justify-between shrink-0"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFB84D]">
                  Fresh Market
                </span>
                <h3 className="text-base font-bold mt-1.5">15-Min Groceries</h3>
              </div>
              <button className="self-start px-3 py-1.5 rounded-xl bg-[#F4511E] text-white text-xs font-bold">
                Explore
              </button>
            </div>
          </div>

          {/* Categories */}
          <div>
            <p
              style={{ color: profile.headerText }}
              className={`text-xs mb-3 ${
                profile.isCommerce
                  ? 'uppercase tracking-wider font-bold'
                  : profile.isMinimal
                  ? 'font-normal'
                  : 'font-bold'
              }`}
            >
              Categories
            </p>

            {profile.categoryLayout === 'grid' ? (
              <div className="grid grid-cols-3 gap-2.5">
                {CATEGORIES.map((cat) => (
                  <div
                    key={cat.name}
                    style={{ backgroundColor: profile.cardBg, border: profile.cardBorder }}
                    className="rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 text-center"
                  >
                    <cat.icon size={18} className="text-[#F4511E]" />
                    <span
                      style={{ color: profile.headerText }}
                      className={`text-[11px] font-bold ${profile.isCommerce ? 'uppercase' : ''}`}
                    >
                      {cat.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex gap-3.5 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <div key={cat.name} className="flex flex-col items-center gap-1.5 shrink-0">
                    <div
                      style={{
                        backgroundColor: profile.cardBg,
                        border: profile.cardBorder,
                        boxShadow: profile.isMinimal ? '0 4px 6px -1px rgba(0,0,0,0.1)' : undefined,
                      }}
                      className="w-12 h-12 rounded-full flex items-center justify-center"
                    >
                      <cat.icon
                        size={18}
                        className={profile.isNextGen ? 'text-[#00D9FF]' : 'text-[#F4511E]'}
                      />
                    </div>
                    <span style={{ color: profile.headerText }} className="text-[11px] font-bold">
                      {cat.name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product / Restaurant Grid */}
          <div className="space-y-3">
            <p
              style={{ color: profile.headerText }}
              className={`text-xs ${
                profile.isCommerce
                  ? 'uppercase tracking-wider font-bold'
                  : profile.isMinimal
                  ? 'font-normal'
                  : 'font-bold'
              }`}
            >
              Featured Near You
            </p>

            <div className="space-y-3">
              {PRODUCTS.map((item) => (
                <div
                  key={item.name}
                  style={{
                    backgroundColor: profile.cardBg,
                    border: profile.cardBorder,
                    boxShadow: profile.isMinimal ? '0 4px 6px -1px rgba(0,0,0,0.06)' : undefined,
                  }}
                  className="rounded-2xl overflow-hidden"
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${profile.badgeStyle}`}
                    >
                      <Flame size={10} />
                      {item.status}
                    </span>
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <h4
                        style={{ color: profile.headerText }}
                        className={`text-sm ${profile.isMinimal ? 'font-medium' : 'font-bold'}`}
                      >
                        {item.name}
                      </h4>
                      <p style={{ color: profile.subText }} className="text-[11px] mt-0.5">
                        {item.tags}
                      </p>
                      <div
                        style={{ color: profile.subText }}
                        className="flex items-center gap-3 text-[11px] mt-1.5"
                      >
                        <span className="flex items-center gap-1">
                          <Star size={11} className="text-[#FFB84D] fill-[#FFB84D]" />
                          {item.rating}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={11} />
                          {item.time}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#F4511E]">{item.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Navigation (h: 80px, pb: 34px) */}
        <nav
          style={{
            height: 80,
            paddingBottom: 20,
            backgroundColor: profile.navBg,
            borderTop: profile.navBorder,
            backdropFilter: profile.isNextGen ? 'blur(20px)' : undefined,
          }}
          className="absolute bottom-0 left-0 right-0 px-5 flex items-center justify-between"
        >
          {[
            { label: 'Home', icon: Home },
            { label: 'Discover', icon: Compass },
            ...(profile.isGradient ? [{ label: 'FAB', icon: Plus }] : []),
            { label: 'Orders', icon: ShoppingBag },
            { label: 'Profile', icon: User },
          ].map((item) => {
            if (item.label === 'FAB') {
              return (
                <button
                  key="fab"
                  style={{
                    width: 48,
                    height: 48,
                    marginTop: -40,
                    background: 'linear-gradient(135deg, #F4511E, #FFB84D)',
                    border: '4px solid white',
                    boxShadow: '0 10px 15px -3px rgba(244, 81, 30, 0.4)',
                  }}
                  className="rounded-full flex items-center justify-center text-white"
                >
                  <Plus size={20} />
                </button>
              );
            }
            const active = activeTab === item.label;
            const navTextColor = profile.isCommerce
              ? active
                ? '#F4511E'
                : '#CBD5E1'
              : active
              ? profile.isNextGen
                ? '#00D9FF'
                : '#F4511E'
              : profile.subText;
            return (
              <button
                key={item.label}
                onClick={() => setActiveTab(item.label)}
                style={{ color: navTextColor }}
                className="flex flex-col items-center gap-1 text-[10px] font-semibold"
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function DesignHubPage() {
  return (
    <div className="min-h-screen bg-[#0F172A] py-12 px-6">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#F4511E]/20 text-[#F4511E] text-xs font-bold uppercase tracking-widest">
            6 Visual Identities • Primary #F4511E
          </span>
          <h1 className="text-3xl font-bold text-white uppercase tracking-wide">
            Delivery App Design System Comparison Hub
          </h1>
          <p className="text-slate-400 text-sm">
            375×812px Mobile Viewports • Premium Orange, Minimal White, Bold Dark, Modern Gradient, Premium Commerce & Next-Gen
          </p>
        </div>

        {/* 3-Column Grid of 375x812px Mobile Viewports */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10 justify-items-center">
          {PROFILES.map((profile) => (
            <MobileViewport key={profile.id} profile={profile} />
          ))}
        </div>
      </div>
    </div>
  );
}

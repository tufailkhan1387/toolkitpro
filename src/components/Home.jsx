import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  flattenAllMenuItems,
  getCategoryToolsPath
} from '../data/menuItems';
import { useSiteNavigation } from '../context/siteNavigation';
import { getCategoryIcon } from '../utils/icons';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  // Categories come in display order (set in the admin panel, or menuItems.js as fallback).
  const { menus: homeCategories } = useSiteNavigation();
  const allMenuItems = useMemo(() => flattenAllMenuItems(homeCategories), [homeCategories]);

  // Handle search
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const filtered = allMenuItems.filter(item => {
        const nameMatch = item.name.toLowerCase().includes(query);
        const categoryMatch = item.category?.toLowerCase().includes(query);
        const sectionMatch = item.section?.toLowerCase().includes(query);
        return nameMatch || categoryMatch || sectionMatch;
      });
      setSearchResults(filtered.slice(0, 8));
      setShowSearchResults(true);
    } else {
      setSearchResults([]);
      setShowSearchResults(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Set meta tags
  useEffect(() => {
    document.title = 'All in One Tools for Easy Workflows and Smart Productivity';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover simple, time-saving All in One Tools to boost your daily tasks and stay organized without effort.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Discover simple, time-saving All in One Tools to boost your daily tasks and stay organized without effort.';
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, []);

  // Handle Enter key to navigate to first result
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && searchResults.length > 0) {
      const firstResult = searchResults[0];
      if (firstResult.href.startsWith('/') && !firstResult.href.endsWith('.html') && firstResult.href !== '#') {
        navigate(firstResult.href);
        setSearchQuery('');
        setSearchResults([]);
        setShowSearchResults(false);
      }
    }
  };

  const handleBookmarkClick = () => {
    alert('Press Ctrl+D (Windows) or Cmd+D (Mac) to bookmark this page!');
  };

  return (
    <main className="py-4 sm:py-8 pb-8 sm:pb-12">

      {/* Hero Section - Premium Design */}
      <section className="relative bg-gradient-to-br from-[#0a1628] via-[#1e3a5f] to-[#3b82f6] py-6 sm:py-12 md:py-16 lg:py-20 px-3 sm:px-4 md:px-6 lg:px-8 text-center overflow-visible w-full sm:w-[calc(100%-2rem)] md:w-[calc(100%-3rem)] max-w-full mx-auto mt-2 sm:mt-4 md:mt-6 mb-16 sm:mb-[140px] md:mb-[120px] lg:mb-[100px] rounded-xl sm:rounded-2xl md:rounded-3xl">
        {/* Animated floating shapes */}
        <div className="absolute w-[150px] h-[150px] sm:w-[200px] sm:h-[200px] md:w-[300px] md:h-[300px] rounded-full opacity-10 pointer-events-none bg-gradient-to-br from-[#60a5fa] to-[#3b82f6] -top-[50px] sm:-top-[80px] md:-top-[100px] -right-[30px] sm:-right-[50px] animate-floatShape"></div>
        <div className="absolute w-[100px] h-[100px] sm:w-[150px] sm:h-[150px] md:w-[200px] md:h-[200px] rounded-full opacity-10 pointer-events-none bg-gradient-to-br from-[#818cf8] to-[#6366f1] bottom-[50px] sm:bottom-[80px] md:bottom-[100px] -left-[40px] sm:-left-[60px] md:-left-[80px] animate-floatShape [animation-direction:reverse] [animation-duration:10s]"></div>
        <div className="absolute w-[80px] h-[80px] sm:w-[120px] sm:h-[120px] md:w-[150px] md:h-[150px] rounded-full opacity-10 pointer-events-none bg-gradient-to-br from-[#38bdf8] to-[#0ea5e9] top-1/2 right-[5%] sm:right-[10%] animate-floatShape [animation-duration:6s] hidden sm:block"></div>
        <div className="absolute w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full opacity-15 pointer-events-none bg-[#fbbf24] top-[15%] sm:top-[20%] left-[10%] sm:left-[15%] animate-floatShape [animation-direction:reverse] [animation-duration:7s] hidden sm:block"></div>

        {/* Twinkling stars */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-twinkle"
              style={{
                top: `${[15, 25, 45, 35, 55, 20, 60, 10][i]}%`,
                left: `${[10, 85, 20, 75, 90, 50, 5, 70][i]}%`,
                animationDelay: `${[0, 0.5, 1, 1.5, 2, 0.3, 1.2, 0.8][i]}s`
              }}
            ></div>
          ))}
        </div>

        <div className="relative z-[2] max-w-[900px] mx-auto px-1 sm:px-2 md:px-0">
          <div className="inline-flex items-center gap-1 sm:gap-1.5 md:gap-2 bg-gradient-to-br from-[rgba(251,191,36,0.2)] to-[rgba(245,158,11,0.15)] backdrop-blur-md border border-[rgba(251,191,36,0.4)] px-2.5 sm:px-3 md:px-4 lg:px-6 py-1 sm:py-1.5 md:py-2 lg:py-2.5 rounded-full text-[10px] sm:text-xs md:text-sm font-semibold text-[#fbbf24] mb-3 sm:mb-4 md:mb-6 lg:mb-8 shadow-[0_0_20px_rgba(251,191,36,0.2)] animate-badgePulse [animation-delay:0.6s]">
            <span className="text-xs sm:text-sm">✨</span>
            <span className="whitespace-nowrap text-[10px] sm:text-xs md:text-sm">20+ New Tools Launching Every Month</span>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-[clamp(2rem,5vw,3.5rem)] font-extrabold text-white leading-tight mb-3 sm:mb-4 md:mb-6 tracking-tight animate-heroFadeInUp [animation-delay:0.1s] px-1 sm:px-2">
            Access 100+ Free Online<br className="hidden sm:block" /> Tools In One Place
          </h1>

          <div ref={searchRef} className="mb-4 sm:mb-6 md:mb-8 lg:mb-10 animate-heroFadeInUp [animation-delay:0.3s] px-1 sm:px-2 relative">
            <div className="flex items-center w-full max-w-[550px] mx-auto bg-white rounded-lg sm:rounded-xl md:rounded-2xl p-0.5 sm:p-1 md:p-1.5 shadow-[0_15px_35px_-5px_rgba(0,0,0,0.3)] sm:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4)] transition-all duration-300 focus-within:-translate-y-0.5 sm:focus-within:-translate-y-1 focus-within:scale-[1.01] sm:focus-within:scale-[1.02] focus-within:shadow-[0_20px_40px_-5px_rgba(0,0,0,0.4)] sm:focus-within:shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5),0_0_30px_rgba(59,130,246,0.4),0_0_0_2px_rgba(59,130,246,0.5)]">
              <div className="px-1.5 sm:px-2 md:px-3 lg:px-4 py-0 pl-1.5 sm:pl-2 md:pl-3 lg:pl-4 text-[#94a3b8] flex items-center flex-shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </div>
              <input
                type="text"
                className="flex-1 border-none bg-transparent px-0.5 sm:px-1 md:px-2 py-1.5 sm:py-2 md:py-2.5 lg:py-3.5 text-xs sm:text-sm md:text-base text-[#1e293b] outline-none placeholder:text-[#94a3b8] min-w-0"
                id="heroSearchInput"
                placeholder="Search tools..."
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => {
                  if (searchResults.length > 0) {
                    setShowSearchResults(true);
                  }
                }}
                onKeyDown={handleKeyDown}
              />
              <div className="hidden md:flex items-center gap-1 px-2 md:px-3 text-[#64748b] flex-shrink-0">
                <kbd className="bg-[#f1f5f9] border border-[#e2e8f0] rounded-md px-1.5 py-0.5 text-xs font-inherit shadow-sm">⌘</kbd>
                <kbd className="bg-[#f1f5f9] border border-[#e2e8f0] rounded-md px-1.5 py-0.5 text-xs font-inherit shadow-sm">K</kbd>
              </div>
            </div>

            {/* Search Results Dropdown */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-[calc(100%-0.5rem)] sm:w-full max-w-[550px] mt-1.5 sm:mt-2 bg-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-2xl max-h-[300px] sm:max-h-[350px] md:max-h-[400px] overflow-y-auto z-[20] border border-gray-200">
                <div className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase border-b border-gray-200 sticky top-0 bg-white text-left">
                  {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}
                </div>
                {searchResults.map((result, idx) => {
                  const isReactRoute = result.href.startsWith('/') && !result.href.endsWith('.html') && result.href !== '#';
                  const LinkComponent = isReactRoute ? Link : 'a';
                  const linkProps = isReactRoute ? { to: result.href } : { href: result.href };
                  return (
                    <LinkComponent
                      key={idx}
                      {...linkProps}
                      className="block px-3 sm:px-4 py-2 sm:py-2.5 md:py-3 cursor-pointer border-b border-gray-100 transition-all hover:bg-blue-50 last:border-b-0 no-underline text-gray-800 text-xs sm:text-sm group text-left"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                        setShowSearchResults(false);
                      }}
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity text-xs sm:text-sm flex-shrink-0">→</span>
                        <div className="flex-1 text-left min-w-0">
                          {result.section && (
                            <div className="text-[10px] sm:text-xs text-gray-500 uppercase mb-0.5 font-medium text-left truncate">{result.section}</div>
                          )}
                          {result.category && !result.section && (
                            <div className="text-[10px] sm:text-xs text-gray-500 uppercase mb-0.5 font-medium text-left truncate">{result.category}</div>
                          )}
                          <div className="font-medium text-gray-900 text-left text-xs sm:text-sm md:text-base truncate">{result.name}</div>
                        </div>
                      </div>
                    </LinkComponent>
                  );
                })}
              </div>
            )}
            {showSearchResults && searchQuery.trim() && searchResults.length === 0 && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-[calc(100%-0.5rem)] sm:w-full max-w-[550px] mt-1.5 sm:mt-2 bg-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-2xl p-3 sm:p-4 z-[20] border border-gray-200">
                <div className="text-xs sm:text-sm text-gray-600 text-center">No tools found matching "{searchQuery}"</div>
              </div>
            )}
          </div>
        </div>

        {/* Floating Card that overlaps next section - Hidden when search results are showing, hidden on mobile */}
        {!showSearchResults && (
          <div className="hidden sm:block absolute -bottom-[60px] sm:-bottom-[70px] md:-bottom-[80px] lg:-bottom-[90px] xl:-bottom-[100px] left-1/2 -translate-x-1/2 w-[calc(100%-0.75rem)] sm:w-[calc(100%-1rem)] md:w-[calc(100%-1.5rem)] lg:w-[calc(100%-2rem)] xl:w-[calc(100%-4rem)] max-w-[900px] bg-gradient-to-br from-[#0ea5e9] via-[#38bdf8] to-[#7dd3fc] rounded-xl sm:rounded-2xl md:rounded-[20px] p-3 sm:p-4 md:p-5 lg:p-6 xl:p-8 shadow-[0_15px_40px_rgba(14,165,233,0.3)] sm:shadow-[0_20px_60px_rgba(14,165,233,0.4),0_0_40px_rgba(56,189,248,0.3)] z-10 text-left transition-all duration-300 hover:-translate-y-1 hover:translate-x-[-50%] hover:shadow-[0_25px_60px_rgba(14,165,233,0.4)] sm:hover:shadow-[0_30px_80px_rgba(14,165,233,0.5),0_0_60px_rgba(56,189,248,0.4)] animate-floatingCardGlow">
            <div className="text-center">
              <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-[1.75rem] font-bold text-white mb-1.5 sm:mb-2 md:mb-3 lg:mb-4 drop-shadow-sm leading-tight">All-in-One Tools Kit for Free Online Tools</h2>
              <p className="max-w- mx-auto text-xs sm:text-sm md:text-base leading-5 sm:leading-6 md:leading-7 text-white/95 drop-shadow-sm px-1 sm:px-2">
              Get everything you need in one place with our All in One Tool platform. Explore a complete Online Toolkit featuring powerful Free Online Tools and Digital Tools for PDF editing, SEO, text, images, calculators, developers, and more. Our fast, secure, and easy-to-use Online Tools help you save time, boost productivity, and complete everyday tasks without downloads or sign-ups.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* What We Offer Section */}
      <section className="py-16 max-w-full mx-auto px-4 sm:px-6">
        <h2 className="text-center text-4xl md:text-3xl sm:text-2xl font-extrabold mb-12 md:mb-8 sm:mb-6 text-[var(--fg)]">
          What We <span className="text-[#2563eb]">Offer?</span>
        </h2>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-8">
          {homeCategories.map((menu) => {
            const accent = menu.accentColor || '#2563eb';
            const categoryPath = getCategoryToolsPath(menu.category);
            const title = menu.shortLabel || menu.label;
            const IconComponent = getCategoryIcon(menu.category || menu.label);

            return (
              <div
                key={menu.category}
                className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] xl:w-[calc(25%-1.125rem)] bg-[var(--card-bg)] rounded-2xl overflow-hidden shadow-lg border border-[var(--border)] relative transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group"
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-1"
                  style={{ background: `linear-gradient(to bottom, ${accent}, #1e3a5f)` }}
                />
                <div className="p-4 sm:p-6 pl-5 sm:pl-7 flex flex-col min-h-[200px] sm:min-h-[220px] h-full">
                  <div className="flex justify-between items-start mb-3 sm:mb-4 gap-3">
                    <h3 className="text-lg sm:text-xl font-bold text-[var(--fg)] leading-snug">
                      {title}
                    </h3>
                    <div
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                      style={{ backgroundColor: accent }}
                      aria-hidden="true"
                    >
                      <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1 mb-4">
                    {menu.description}
                  </p>

                  <Link
                    to={categoryPath}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold no-underline mt-auto"
                    // Mixed with the text color so every category color is readable in light and dark mode.
                    style={{ color: `color-mix(in srgb, ${accent} 60%, var(--fg))` }}
                  >
                    View all {title}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-gradient-to-br from-[#0a1628] via-[#1e3a5f] to-[#3b82f6] py-8 sm:py-12 md:py-16 px-4 sm:px-6 md:px-8 text-center overflow-hidden rounded-2xl sm:rounded-3xl w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-full mx-auto my-8 sm:my-10 md:my-12">
        <div className="relative z-[2] max-w-full mx-auto">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/15 backdrop-blur-md border border-white/20 px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium text-[#fbbf24] mb-4 sm:mb-6">
            <span>✨</span>
            <span className="whitespace-nowrap">20+ New Tools Launching Every Month</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[clamp(2rem,5vw,3rem)] font-extrabold text-white leading-tight mb-3 sm:mb-4 px-2">
            Ready To Get Started?
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-white/80 leading-relaxed mb-6 sm:mb-8 px-2">
            All our text tools are completely free, run in your browser, and require no sign-up. Start using them now!
          </p>
          <button
            className="inline-flex items-center gap-2 bg-[#0f172a] text-white px-4 sm:px-6 md:px-8 py-3 sm:py-3.5 md:py-4 rounded-full text-sm sm:text-base font-semibold no-underline border-none cursor-pointer transition-all duration-300 shadow-[0_4px_15px_rgba(0,0,0,0.3)] hover:bg-[#1e293b] hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(0,0,0,0.4)]"
            onClick={handleBookmarkClick}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-5 sm:h-5">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
            <span className="hidden sm:inline">Add ToolKIT Pro to Your Bookmarks
            </span>
            <span className="sm:hidden">Bookmark</span>
          </button>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-8 sm:py-12 md:py-16 max-w-full mx-auto px-4 sm:px-6">
        <h2 className="text-center text-2xl sm:text-3xl md:text-4xl font-extrabold mb-6 sm:mb-8 md:mb-12 text-[var(--fg)]">
          Why <span className="text-[#2563eb]">Choose Us?</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {/* Card 1: All-in-One Platform */}
          <div className="bg-[var(--card-bg)] rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg border border-[var(--border)] relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#2563eb] to-[#1e3a5f]"></div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-15 md:h-15 bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] rounded-xl flex items-center justify-center mb-4 sm:mb-5 md:mb-6">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-[#2563eb]">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[var(--fg)] mb-3 sm:mb-4">All-in-One Online Toolkit
            </h3>
            <p className="text-sm sm:text-[0.95rem] text-[var(--muted)] leading-relaxed">
            Get access to a complete Online Toolkit with Free Online Tools for AI, PDF, SEO, text, images, developers, utilities, legal, and security. Everything you need is available in one place to help you work faster and smarter.
            </p>
          </div>

          {/* Card 2: Expertise & Productivity Focused */}
          <div className="bg-[var(--card-bg)] rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg border border-[var(--border)] relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#2563eb] to-[#1e3a5f]"></div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-15 md:h-15 bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] rounded-xl flex items-center justify-center mb-4 sm:mb-5 md:mb-6">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-[#2563eb]">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[var(--fg)] mb-3 sm:mb-4">Fast, Free & Secure Online Tools</h3>
            <p className="text-sm sm:text-[0.95rem] text-[var(--muted)] leading-relaxed">
            Our Digital Tools are browser-based, fast, and secure, requiring no downloads or sign-ups. Use reliable Online Tools anytime, anywhere while keeping your files and data protected
            </p>
          </div>

          {/* Card 3: User-Friendly & Trust Based */}
          <div className="bg-[var(--card-bg)] rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg border border-[var(--border)] relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#2563eb] to-[#1e3a5f]"></div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-15 md:h-15 bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] rounded-xl flex items-center justify-center mb-4 sm:mb-5 md:mb-6">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-[#2563eb]">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <polyline points="9 12 11 14 15 10"></polyline>
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[var(--fg)] mb-3 sm:mb-4">Built for Productivity & Better Results
            </h3>
            <p className="text-sm sm:text-[0.95rem] text-[var(--muted)] leading-relaxed">
            Whether you're a student, developer, marketer, business owner, or content creator, ToolKIT Pro offers powerful AI Tools, SEO Tools, PDF Tools, Text Editing Tools, and Developer Tools designed to improve productivity and simplify everyday tasks.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;

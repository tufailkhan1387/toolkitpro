import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getToolIcon, getCategoryIcon } from '../utils/icons';
import {
  flattenAllMenuItems,
  getCategoryToolsPath,
  getDropdownPreview,
  getMainNavbarItems,
  getMoreNavbarItems,
  MORE_DROPDOWN_TOOL_LIMIT
} from '../data/menuItems';
import { useSiteNavigation } from '../context/siteNavigation';

const BOOKMARKS_KEY = 'tt_tool_bookmarks';

const toolLinkClass =
  'block w-full px-4 py-2.5 text-left text-sm no-underline text-[var(--fg)] transition-colors hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)]';

const navTriggerClass = (active) =>
  `flex items-center gap-1 rounded-lg border-none px-2.5 py-1.5 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${active
    ? 'bg-[#f0f1f3] text-[var(--fg)] dark:bg-[var(--accent-soft)]'
    : 'bg-transparent text-[var(--fg)] hover:bg-[#f0f1f3] dark:hover:bg-[var(--accent-soft)]'
  }`;

const dropdownPanelClass = (open) =>
  `absolute top-full left-0 mt-2 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] shadow-lg z-[1000] transition-all ${open ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-1 pointer-events-none'
  }`;

const LogoIcon = () => (
  <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8 shrink-0" aria-hidden="true">
    <path
      d="M8 24L14 8L18 16L24 6"
      stroke="#2563eb"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6 20H12M20 12H26"
      stroke="#2563eb"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="16" cy="16" r="3" fill="#2563eb" />
  </svg>
);

const ChevronDown = ({ open }) => (
  <svg
    className={`w-3.5 h-3.5 text-[var(--muted)] transition-transform ${open ? 'rotate-180' : ''}`}
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
      clipRule="evenodd"
    />
  </svg>
);

const SearchIcon = () => (
  <svg className="w-4 h-4 text-[var(--muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const BookmarkIcon = ({ filled }) => (
  <svg
    className={`w-5 h-5 ${filled ? 'fill-[#2563eb] text-[#2563eb]' : 'fill-none text-[var(--fg)]'}`}
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const loadBookmarks = () => {
  try {
    const saved = localStorage.getItem(BOOKMARKS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const CategoryIconBadge = ({ menu, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const IconComponent = getCategoryIcon(menu.category || menu.label);
  return (
    <span
      className={`${dim} shrink-0 rounded-lg flex items-center justify-center text-white`}
      style={{ backgroundColor: menu.accentColor || '#6366f1' }}
      aria-hidden="true"
    >
      <IconComponent className={iconSize} />
    </span>
  );
};

const ToolRowIcon = ({ name }) => {
  const IconComponent = getToolIcon(name);
  return (
    <span
      className="w-7 h-7 shrink-0 rounded-md bg-[#ede9fe] dark:bg-[var(--accent-soft)] flex items-center justify-center text-[#7c3aed]"
      aria-hidden="true"
    >
      <IconComponent className="w-3.5 h-3.5" />
    </span>
  );
};

const CategoryMegaDropdown = ({ menu, onNavigate, compact = false }) => {
  const { preview, total } = getDropdownPreview(menu);

  return (
    <div className={compact ? 'py-1' : 'p-1.5 min-w-[260px] max-w-[300px]'}>
      {preview.map((item, idx) => {
        const isReactRoute = item.href.startsWith('/') && !item.href.endsWith('.html');
        const LinkComponent = isReactRoute ? Link : 'a';
        const linkProps = isReactRoute ? { to: item.href } : { href: item.href };
        const rowClass = compact
          ? toolLinkClass
          : 'flex items-center gap-2.5 px-2.5 py-2 rounded-lg no-underline text-sm text-[var(--fg)] transition-colors hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)]';
        return (
          <LinkComponent key={`${item.href}-${idx}`} {...linkProps} className={rowClass} onClick={onNavigate}>
            {!compact && <ToolRowIcon name={item.name} />}
            <span className="truncate">{item.name}</span>
          </LinkComponent>
        );
      })}
      <div className={`my-1 border-t border-[var(--border)] ${compact ? 'mx-4' : 'mx-2'}`} />
      <Link
        to={getCategoryToolsPath(menu.category)}
        onClick={onNavigate}
        className={`flex items-center gap-3 no-underline text-[var(--fg)] transition-colors hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)] ${compact ? 'px-4 py-3' : 'px-2.5 py-2.5 rounded-lg'
          }`}
      >
        <CategoryIconBadge menu={menu} />
        <div className="min-w-0">
          <div className="font-semibold text-sm leading-tight">View All</div>
          <div className="text-xs text-[var(--muted)] mt-0.5">
            {total} {total === 1 ? 'tool' : 'tools'}
          </div>
        </div>
      </Link>
    </div>
  );
};

const ToolMenuRow = ({ item, onNavigate, className }) => {
  const isReactRoute = item.href.startsWith('/') && !item.href.endsWith('.html');
  const LinkComponent = isReactRoute ? Link : 'a';
  const linkProps = isReactRoute ? { to: item.href } : { href: item.href };
  return (
    <LinkComponent {...linkProps} className={className} onClick={onNavigate}>
      <ToolRowIcon name={item.name} />
      <span className="truncate">{item.name}</span>
    </LinkComponent>
  );
};

const MoreCategorySection = ({ menu, onNavigate }) => {
  const { preview, total } = getDropdownPreview(menu, MORE_DROPDOWN_TOOL_LIMIT);
  const viewLabel = menu.shortLabel || menu.label;
  const toolRowClass =
    'flex items-center gap-2 px-2 py-1.5 rounded-md no-underline text-sm text-[var(--fg)] transition-colors hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)]';

  return (
    <div className="min-w-0">
      <Link
        to={getCategoryToolsPath(menu.category)}
        onClick={onNavigate}
        className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg no-underline text-[var(--fg)] transition-colors hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)]"
      >
        <CategoryIconBadge menu={menu} size="sm" />
        <div className="min-w-0">
          <div className="font-semibold text-sm leading-tight truncate">{viewLabel}</div>
          <div className="text-xs text-[var(--muted)]">
            {total} {total === 1 ? 'tool' : 'tools'}
          </div>
        </div>
      </Link>
      <div className="mt-0.5 pl-1">
        {preview.map((item, idx) => (
          <ToolMenuRow key={`${item.href}-${idx}`} item={item} onNavigate={onNavigate} className={toolRowClass} />
        ))}
      </div>
    </div>
  );
};

const ChevronRight = () => (
  <svg
    className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--fg)] transition-colors"
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.24a.75.75 0 010 1.08l-4.5 4.24a.75.75 0 01-1.06-.02z"
      clipRule="evenodd"
    />
  </svg>
);

const DesktopMoreMenu = ({ categories, onNavigate }) => {
  const sortedCategories = [...categories].sort((a, b) => b.items.length - a.items.length);
  return (
    <div className="py-2 min-w-[240px]">
      {sortedCategories.map((menu) => (
        <div key={menu.category} className="group relative">
          <Link
            to={getCategoryToolsPath(menu.category)}
            onClick={onNavigate}
            className="flex items-center justify-between px-4 py-2.5 text-sm text-[var(--fg)] hover:bg-[#f3f4f6] group-hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)] dark:group-hover:bg-[var(--accent-soft)] transition-colors"
          >
            <div className="flex items-center gap-3">
              <CategoryIconBadge menu={menu} size="sm" />
              <span className="font-medium">{menu.shortLabel || menu.label}</span>
            </div>
            <ChevronRight />
          </Link>

          <div className="absolute left-full top-0 -mt-2 ml-0 hidden group-hover:block w-[280px] bg-[var(--card-bg)] border border-[var(--border)] rounded-xl shadow-xl z-[1010]">
            <div className="absolute -left-2 top-0 bottom-0 w-2 bg-transparent" />
            <div className="py-2 max-h-[70vh] overflow-y-auto">
              <div className="px-4 py-2 border-b border-[var(--border)] mb-1">
                <div className="font-semibold text-sm">{menu.label}</div>
                <div className="text-xs text-[var(--muted)]">{menu.items.length} tools</div>
              </div>
              {menu.items.slice(0, 3).map((item, idx) => (
                <ToolMenuRow key={`${item.href}-${idx}`} item={item} onNavigate={onNavigate} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[var(--fg)] hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)] transition-colors" />
              ))}
              <div className="border-t border-[var(--border)] mt-1 mx-2">
                <Link
                  to={getCategoryToolsPath(menu.category)}
                  onClick={onNavigate}
                  className="flex items-center gap-3 no-underline text-[var(--fg)] transition-colors hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)] px-2.5 py-2.5 rounded-lg"
                >
                  <CategoryIconBadge menu={menu} />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm leading-tight">View All</div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {menu.items.length} {menu.items.length === 1 ? 'tool' : 'tools'}
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const MobileMoreMenu = ({ categories, onNavigate }) => {
  const sortedCategories = [...categories].sort((a, b) => b.items.length - a.items.length);
  return (
    <div className="p-2 w-full">
      <div className="flex flex-col gap-4">
        {sortedCategories.map((menu) => (
          <MoreCategorySection key={menu.category} menu={menu} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
};

const Navbar = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [activeMobileSubmenu, setActiveMobileSubmenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [bookmarks, setBookmarks] = useState(loadBookmarks);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('tt_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const navMenuRef = useRef(null);
  const dropdownRefs = useRef({});
  const searchRef = useRef(null);
  const bookmarksRef = useRef(null);
  const searchInputRef = useRef(null);

  const { menus } = useSiteNavigation();
  const allMenuItems = useMemo(() => flattenAllMenuItems(menus), [menus]);
  const mainNavItems = useMemo(() => getMainNavbarItems(menus), [menus]);
  const moreNavItems = useMemo(() => getMoreNavbarItems(menus), [menus]);
  const currentTool = useMemo(
    () => allMenuItems.find((item) => item.href === location.pathname),
    [allMenuItems, location.pathname]
  );
  const isCurrentBookmarked = bookmarks.some((b) => b.href === location.pathname);

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  const toggleDropdown = (category) => {
    setOpenDropdown(openDropdown === category ? null : category);
    setShowBookmarks(false);
  };

  const toggleMobileSubmenu = (category) => {
    setActiveMobileSubmenu(activeMobileSubmenu === category ? null : category);
  };

  const closeAllMenus = () => {
    setOpenDropdown(null);
    setIsMobileMenuOpen(false);
    setActiveMobileSubmenu(null);
    setShowBookmarks(false);
    document.body.style.overflow = '';
    setShowSearchResults(false);
    setSearchQuery('');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (!isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      setActiveMobileSubmenu(null);
    } else {
      document.body.style.overflow = '';
    }
  };

  const saveBookmarks = (next) => {
    setBookmarks(next);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  };

  const toggleBookmarkCurrent = () => {
    if (!currentTool) return;
    if (isCurrentBookmarked) {
      saveBookmarks(bookmarks.filter((b) => b.href !== currentTool.href));
    } else {
      saveBookmarks([...bookmarks, { name: currentTool.name, href: currentTool.href }]);
    }
  };

  const removeBookmark = (href) => {
    saveBookmarks(bookmarks.filter((b) => b.href !== href));
  };

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      document.body.classList.toggle('dark', next);
      localStorage.setItem('tt_theme', next ? 'dark' : 'light');
      return next;
    });
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = allMenuItems.filter((item) => {
      const nameMatch = item.name.toLowerCase().includes(query);
      const categoryMatch = item.category?.toLowerCase().includes(query);
      const sectionMatch = item.section?.toLowerCase().includes(query);
      return nameMatch || categoryMatch || sectionMatch;
    });

    const results = filtered.slice(0, 10);
    setSearchResults(results);
    setShowSearchResults(!!results.length);
  }, [searchQuery, allMenuItems]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
      if (bookmarksRef.current && !bookmarksRef.current.contains(event.target)) {
        setShowBookmarks(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (window.innerWidth >= 1024 && openDropdown) {
        const dropdownElement = dropdownRefs.current[openDropdown];
        if (dropdownElement && !dropdownElement.contains(event.target)) {
          setOpenDropdown(null);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdown]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        document.body.style.overflow = '';
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    document.body.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowSearchResults(!!searchQuery.trim());
      }
      if (e.ctrlKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        toggleTheme();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery]);

  const searchDropdown = (
    <>
      {showSearchResults && searchResults.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl shadow-xl max-h-[60vh] overflow-y-auto z-[1000]">
          <div className="px-3 py-2 text-xs font-semibold text-[var(--muted)] uppercase border-b border-[var(--border)]">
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
                className="block px-4 py-2.5 border-b border-[var(--border)] last:border-b-0 no-underline text-[var(--fg)] text-sm hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)]"
                onClick={closeAllMenus}
              >
                {result.section && (
                  <span className="block text-xs text-[var(--muted)] uppercase mb-0.5">{result.section}</span>
                )}
                {result.category && !result.section && (
                  <span className="block text-xs text-[var(--muted)] uppercase mb-0.5">{result.category}</span>
                )}
                <span className="font-medium">{result.name}</span>
              </LinkComponent>
            );
          })}
        </div>
      )}
      {showSearchResults && searchQuery.trim() && searchResults.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl shadow-xl p-4 z-[1000]">
          <p className="text-sm text-[var(--muted)] text-center">No tools found matching &quot;{searchQuery}&quot;</p>
        </div>
      )}
    </>
  );

  return (
    <>
      <header className="sticky top-0 z-[100] bg-[var(--card-bg)] border-b border-[var(--border)]">
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-4 lg:px-6">
          <div className="flex h-14 sm:h-16 items-center gap-2 sm:gap-3 min-w-0">
            {/* Brand */}
            <Link
              to="/"
              onClick={closeAllMenus}
              aria-label="ToolKit Pro home"
              className="flex shrink-0 items-center gap-2 no-underline text-inherit"
            >
              <LogoIcon />
              <span className="hidden font-bold text-[var(--fg)] whitespace-nowrap md:inline text-sm lg:text-base">
                ToolKit Pro
              </span>
            </Link>

            {/* Center nav — main tabs + More mega-menu */}
            <nav className="hidden lg:flex flex-1 min-w-0 items-center justify-center" aria-label="Tool categories">
              <div className="flex flex-nowrap items-center gap-0.5">
                {mainNavItems.map((menu) => (
                  <div
                    key={menu.category}
                    className="relative shrink-0"
                    ref={(el) => (dropdownRefs.current[menu.category] = el)}
                    onMouseEnter={() => setOpenDropdown(menu.category)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      title={menu.label}
                      className={navTriggerClass(openDropdown === menu.category)}
                      onClick={() => toggleDropdown(menu.category)}
                      aria-expanded={openDropdown === menu.category}
                    >
                      <span>{menu.shortLabel || menu.label}</span>
                      <ChevronDown open={openDropdown === menu.category} />
                    </button>
                    <div className="absolute top-full left-0 w-full h-2 bg-transparent" />
                    <div className={`${dropdownPanelClass(openDropdown === menu.category)} max-h-[70vh] overflow-y-auto`}>
                      <CategoryMegaDropdown menu={menu} onNavigate={closeAllMenus} />
                    </div>
                  </div>
                ))}
                {moreNavItems.length > 0 && (
                  <div className="relative shrink-0" ref={(el) => (dropdownRefs.current.more = el)}
                    onMouseEnter={() => setOpenDropdown('more')}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      className={navTriggerClass(openDropdown === 'more')}
                      onClick={() => toggleDropdown('more')}
                      aria-expanded={openDropdown === 'more'}
                    >
                      <span>More</span>
                      <ChevronDown open={openDropdown === 'more'} />
                    </button>
                    <div className="absolute top-full left-0 w-full h-2 bg-transparent" />
                    <div className={`${dropdownPanelClass(openDropdown === 'more')} left-auto right-0 overflow-visible`}>
                      <DesktopMoreMenu categories={moreNavItems} onNavigate={closeAllMenus} />
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* Right: search + bookmark + mobile menu */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Search — desktop pill */}
              <div ref={searchRef} className="relative hidden md:block">
                <div className="relative flex items-center">
                  <span className="absolute left-3 pointer-events-none">
                    <SearchIcon />
                  </span>
                  <input
                    ref={searchInputRef}
                    type="text"
                    className="h-9 w-32 rounded-full border-0 bg-[#f3f4f6] pl-8 pr-2 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 dark:bg-[var(--bg)] lg:w-36 xl:w-44 xl:pl-9 xl:pr-12 mr-1"
                    placeholder="Search tools..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSearchResults(true);
                    }}
                    onFocus={() => {
                      if (searchResults.length > 0) setShowSearchResults(true);
                    }}
                  />
                  <kbd className="pointer-events-none absolute right-2.5 hidden xl:inline-flex items-center gap-0.5 rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-1.5 py-0.5 text-[0.65rem] font-medium text-[var(--muted)]">
                    {isMac ? '⌘' : 'Ctrl'} K
                  </kbd>
                </div>
                {searchDropdown}
              </div>

              {/* Bookmark button */}
              <div ref={bookmarksRef} className="relative">
                <button
                  type="button"
                  className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border transition-colors ${showBookmarks || isCurrentBookmarked
                    ? 'border-[#2563eb] bg-[#eff6ff] dark:bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--card-bg)] hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)]'
                    }`}
                  onClick={() => {
                    setShowBookmarks(!showBookmarks);
                    setOpenDropdown(null);
                  }}
                  title="Bookmarks"
                  aria-label="Bookmarks"
                  aria-expanded={showBookmarks}
                >
                  <BookmarkIcon filled={isCurrentBookmarked} />
                </button>
                {showBookmarks && (
                  <div className="absolute top-full right-0 mt-2 w-64 sm:w-72 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl shadow-xl z-[1000] overflow-hidden">
                    <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[var(--fg)]">Bookmarks</span>
                      {currentTool && (
                        <button
                          type="button"
                          onClick={toggleBookmarkCurrent}
                          className="text-xs font-medium text-[#2563eb] bg-transparent border-none cursor-pointer hover:underline whitespace-nowrap"
                        >
                          {isCurrentBookmarked ? 'Remove page' : 'Save page'}
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {bookmarks.length === 0 ? (
                        <p className="px-4 py-6 text-sm text-[var(--muted)] text-center">
                          {currentTool
                            ? 'Save this tool for quick access.'
                            : 'Open a tool, then save it here.'}
                        </p>
                      ) : (
                        bookmarks.map((item) => {
                          const isReactRoute = item.href.startsWith('/') && !item.href.endsWith('.html');
                          const LinkComponent = isReactRoute ? Link : 'a';
                          const linkProps = isReactRoute ? { to: item.href } : { href: item.href };
                          return (
                            <div key={item.href} className="flex items-center group">
                              <LinkComponent
                                {...linkProps}
                                className="flex-1 px-4 py-2.5 text-sm no-underline text-[var(--fg)] hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)] truncate"
                                onClick={closeAllMenus}
                              >
                                {item.name}
                              </LinkComponent>
                              <button
                                type="button"
                                onClick={() => removeBookmark(item.href)}
                                className="px-3 py-2 text-[var(--muted)] hover:text-red-500 bg-transparent border-none cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                                aria-label={`Remove ${item.name} from bookmarks`}
                              >
                                ×
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile menu toggle */}
              <button
                type="button"
                className={`lg:hidden flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] cursor-pointer ${isMobileMenuOpen ? 'border-[#2563eb]' : ''
                  }`}
                onClick={toggleMobileMenu}
                aria-label="Toggle menu"
              >
                <span
                  className={`w-4 h-0.5 bg-[var(--fg)] rounded transition-all ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''
                    }`}
                />
                <span className={`w-4 h-0.5 bg-[var(--fg)] rounded transition-all ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
                <span
                  className={`w-4 h-0.5 bg-[var(--fg)] rounded transition-all ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''
                    }`}
                />
              </button>
            </div>
          </div>

          {/* Mobile search row */}
          <div ref={searchRef} className="sm:hidden pb-3 relative">
            <div className="relative flex items-center">
              <span className="absolute left-3.5 pointer-events-none">
                <SearchIcon />
              </span>
              <input
                type="text"
                className="w-full h-9 pl-9 pr-4 text-sm bg-[#f3f4f6] dark:bg-[var(--bg)] border-0 rounded-full text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => {
                  if (searchResults.length > 0) setShowSearchResults(true);
                }}
              />
            </div>
            {searchDropdown}
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <nav
        className={`lg:hidden fixed top-0 right-0 w-[min(320px,88vw)] h-screen bg-[var(--card-bg)] shadow-2xl z-[1001] flex flex-col p-4 overflow-y-auto transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        ref={navMenuRef}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-4 mb-2 border-b border-[var(--border)]">
          <span className="font-semibold text-[var(--fg)]">Menu</span>
          <button
            type="button"
            onClick={toggleMobileMenu}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-[var(--border)] bg-transparent cursor-pointer text-[var(--fg)] text-xl"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col gap-1.5 flex-1">
          {mainNavItems.map((menu) => (
            <div key={menu.category}>
              <button
                type="button"
                className={`flex w-full px-4 py-3 text-sm justify-between items-center text-left rounded-lg border cursor-pointer transition-colors ${activeMobileSubmenu === menu.category
                  ? 'border-[#2563eb] text-[#2563eb] bg-[#eff6ff] dark:bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] text-[var(--fg)] bg-transparent'
                  }`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMobileSubmenu(menu.category);
                }}
              >
                <span className="font-medium">{menu.shortLabel || menu.label}</span>
                <ChevronDown open={activeMobileSubmenu === menu.category} />
              </button>
              {activeMobileSubmenu === menu.category && (
                <div className="mt-1 border border-[var(--border)] rounded-lg overflow-hidden">
                  <CategoryMegaDropdown menu={menu} onNavigate={closeAllMenus} compact />
                </div>
              )}
            </div>
          ))}
          {moreNavItems.length > 0 && (
            <div>
              <button
                type="button"
                className={`flex w-full px-4 py-3 text-sm justify-between items-center text-left rounded-lg border cursor-pointer transition-colors ${activeMobileSubmenu === 'more'
                  ? 'border-[#2563eb] text-[#2563eb] bg-[#eff6ff] dark:bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] text-[var(--fg)] bg-transparent'
                  }`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMobileSubmenu('more');
                }}
              >
                <span className="font-medium">More</span>
                <ChevronDown open={activeMobileSubmenu === 'more'} />
              </button>
              {activeMobileSubmenu === 'more' && (
                <div className="mt-1 border border-[var(--border)] rounded-lg overflow-hidden p-2">
                  <MobileMoreMenu categories={moreNavItems} onNavigate={closeAllMenus} />
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="mt-4 w-full py-2.5 text-sm rounded-lg border border-[var(--border)] bg-transparent text-[var(--fg)] cursor-pointer hover:bg-[#f3f4f6] dark:hover:bg-[var(--accent-soft)]"
        >
          {isDarkMode ? '☀️ Light mode' : '🌙 Dark mode'}
        </button>
      </nav>

      <div
        className={`lg:hidden fixed inset-0 bg-black/40 z-[1000] transition-opacity ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        onClick={() => {
          setIsMobileMenuOpen(false);
          document.body.style.overflow = '';
        }}
      />
    </>
  );
};

export default Navbar;

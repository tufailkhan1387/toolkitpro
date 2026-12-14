import { useEffect, useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { flattenMenuTools, getCategoryBySlug } from '../data/menuItems';
import { useSiteNavigation } from '../context/siteNavigation';
import { getToolIcon, getCategoryIcon } from '../utils/icons';

const CARD_ICON_COLORS = [
  '#8b5cf6',
  '#3b82f6',
  '#ef4444',
  '#14b8a6',
  '#22c55e',
  '#f97316',
  '#ec4899',
  '#6366f1',
  '#0ea5e9',
  '#a855f7',
];

function hashIndex(str, mod) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h + str.charCodeAt(i) * (i + 1)) % mod;
  return h;
}

function getToolDescription(item) {
  if (item.description) return item.description;

  const name = item.name;
  const lower = name.toLowerCase();

  if (lower.includes('pdf')) {
    return `Process PDF files online — ${name.replace(/^./, (c) => c.toLowerCase())} quickly and securely.`;
  }
  if (lower.includes('ai ') || lower.startsWith('ai ')) {
    return `AI-powered ${name.replace(/^AI\s+/i, '')} — fast results with no signup required.`;
  }
  if (lower.includes('converter') || lower.includes('convert')) {
    return `Convert between formats easily with our free ${name} tool.`;
  }
  if (lower.includes('generator') || lower.includes('maker')) {
    return `Generate output instantly using the ${name} — free and browser-based.`;
  }
  if (lower.includes('checker') || lower.includes('analyzer') || lower.includes('test')) {
    return `Analyze and review content with ${name}. Get clear results in seconds.`;
  }
  if (item.section) {
    return `${item.section} utility — open ${name} and start working in your browser.`;
  }
  return `Free online ${name} tool. No installation or registration needed.`;
}

const HomeIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7A1 1 0 003 11h1v6a1 1 0 001 1h3a1 1 0 001-1v-3a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 001 1h3a1 1 0 001-1v-6h1a1 1 0 00.707-1.707l-7-7z" />
  </svg>
);

const ChevronRight = () => (
  <svg className="w-3.5 h-3.5 text-[var(--muted)]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.08-1.04l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
      clipRule="evenodd"
    />
  </svg>
);

const CategoryHeaderIcon = ({ category, color }) => {
  const IconComponent = getCategoryIcon(category);
  return (
    <div
      className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl shadow-sm sm:h-20 sm:w-20"
      style={{ backgroundColor: color }}
    >
      <IconComponent className="h-9 w-9 text-white sm:h-10 sm:w-10" />
    </div>
  );
};

const ToolCardIcon = ({ name, index }) => {
  const color = CARD_ICON_COLORS[index % CARD_ICON_COLORS.length];
  const IconComponent = getToolIcon(name);

  return (
    <div
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      <IconComponent className="w-5 h-5" />
    </div>
  );
};

const ToolCard = ({ item, index }) => {
  const isReactRoute = item.href.startsWith('/') && !item.href.endsWith('.html');
  const LinkComponent = isReactRoute ? Link : 'a';
  const linkProps = isReactRoute ? { to: item.href } : { href: item.href };
  const description = getToolDescription(item);
  const iconIndex = hashIndex(item.href || item.name, CARD_ICON_COLORS.length);

  return (
    <LinkComponent
      {...linkProps}
      className="group flex items-start gap-3 rounded-2xl border border-transparent bg-[#f4f5f7] p-4 no-underline transition-all hover:border-[var(--border)] hover:bg-[#eef0f3] hover:shadow-sm dark:bg-[var(--card-bg)] dark:hover:bg-[var(--accent-soft)]"
    >
      <ToolCardIcon name={item.name} index={iconIndex} />
      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="truncate text-[0.95rem] font-bold leading-snug text-[var(--fg)] group-hover:text-[#2563eb]">
          {item.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">{description}</p>
      </div>
    </LinkComponent>
  );
};

const CategoryTools = () => {
  const { category } = useParams();
  const { menus } = useSiteNavigation();
  const menu = getCategoryBySlug(category, menus);

  const allTools = useMemo(() => (menu ? flattenMenuTools(menu) : []), [menu]);
  const accentColor = menu?.accentColor || '#14b8a6';

  useEffect(() => {
    if (!menu) return;

    document.title = menu.metaTitle || `${menu.label} - All Tools | ToolKit Pro`;
    const metaDescription = document.querySelector('meta[name="description"]');
    const desc = menu.description || `Browse all ${menu.label} on ToolKit Pro.`;
    if (metaDescription) {
      metaDescription.setAttribute('content', desc);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = desc;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    const canonicalUrl = `${window.location.origin}/tools/${category}`;
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonicalUrl;
      document.getElementsByTagName('head')[0].appendChild(canonicalLink);
    }
  }, [menu, category]);

  if (!menu) {
    return <Navigate to="/" replace />;
  }

  const toolCount = allTools.length;
  const toolLabel = toolCount === 1 ? '1 free online tool' : `${toolCount} free online tools`;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="mb-8 flex items-center gap-2 text-sm" aria-label="Breadcrumb">
          <Link
            to="/"
            className="flex items-center text-[var(--muted)] no-underline transition-colors hover:text-[var(--fg)]"
            aria-label="Home"
          >
            <HomeIcon />
          </Link>
          <ChevronRight />
          <span className="font-medium text-[var(--fg)]">{menu.label}</span>
        </nav>

        {/* Category header */}
        <header className="mb-10">
          <div className="flex flex-wrap items-start gap-4 sm:gap-5">
            <CategoryHeaderIcon category={menu.category} color={accentColor} />
            <div className="min-w-0 pt-1">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl lg:text-4xl">
                {menu.label}
              </h1>
              <p className="mt-1 text-sm text-[var(--muted)] sm:text-base">{toolLabel}</p>
            </div>
          </div>
          {menu.description && (
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {menu.description}
            </p>
          )}
        </header>

        {/* Tools grid */}
        {menu.sections ? (
          <div className="space-y-12">
            {menu.sections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-4 text-lg font-bold text-[var(--fg)]">{section.title}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
                  {section.items.map((item, idx) => (
                    <ToolCard key={item.href} item={{ ...item, section: section.title }} index={idx} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {menu.items.map((item, idx) => (
              <ToolCard key={item.href} item={item} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryTools;

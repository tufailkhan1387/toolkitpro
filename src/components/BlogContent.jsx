import { Link } from 'react-router-dom';

/** Renders blog post content blocks (used by the blog page and the admin preview). */
function renderBlock(item, index) {
  switch (item.type) {
    case 'heading':
      return (
        <h2 key={index} className="text-2xl sm:text-3xl font-bold mt-8 mb-4 text-[var(--fg)]">
          {item.text}
        </h2>
      );
    case 'subheading':
      return (
        <h3 key={index} className="text-xl sm:text-2xl font-bold mt-6 mb-3 text-[var(--fg)]">
          {item.text}
        </h3>
      );
    case 'minor_heading':
      return (
        <h4 key={index} className="text-lg sm:text-xl font-bold mt-4 mb-2 text-[var(--fg)]">
          {item.text}
        </h4>
      );
    case 'paragraph':
      return (
        <p key={index} className="text-base sm:text-lg text-[var(--muted)] mb-6 leading-relaxed">
          {item.text}
        </p>
      );
    case 'list':
      return (
        <ul key={index} className="list-disc list-inside space-y-2 mb-6 text-base sm:text-lg text-[var(--muted)]">
          {item.items.map((listItem, idx) => (
            <li key={idx} className="leading-relaxed">{listItem}</li>
          ))}
        </ul>
      );
    case 'cta':
      return (
        <div key={index} className="mb-8">
          {/^https?:\/\//i.test(item.link) ? (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-3 bg-[var(--accent)] text-white rounded-lg font-semibold no-underline transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              {item.text}
            </a>
          ) : (
            <Link
              to={item.link}
              className="inline-block px-6 py-3 bg-[var(--accent)] text-white rounded-lg font-semibold no-underline transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              {item.text}
            </Link>
          )}
        </div>
      );
    case 'box':
      return (
        <div key={index} className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-md mb-12 last:mb-0 transform transition-all hover:shadow-lg">
          {item.content.map((subItem, subIndex) => renderBlock(subItem, `${index}-${subIndex}`))}
        </div>
      );
    default:
      return null;
  }
}

export default function BlogContent({ blocks }) {
  return <div className="space-y-8">{blocks.map((item, index) => renderBlock(item, index))}</div>;
}

import { Link } from 'react-router-dom';
import { flattenAllMenuItems } from '../data/menuItems';
import { useSiteNavigation } from '../context/siteNavigation';
import { useRelatedTools } from '../hooks/useRelatedTools';

// Menu data structure (same as Navbar and Home)
const menuItems = [
  {
    category: 'ai',
    label: 'Toolkit Pro AI',
    items: [
      { name: 'AI Chat Assistant', href: '/ai-assistant' }
    ]
  },
  {
    category: 'education',
    label: 'Education Tools',
    items: [
      { name: 'AI Homework Solver', href: '/homework-solver' },
      { name: 'AI Practice Generator', href: '/practice-generator' },
      { name: 'AI Quiz Maker', href: '/quiz-maker' },
      { name: 'AI Reading Assistant', href: '/reading-assistant' },
      { name: 'AI Science Lab Simulator', href: '/science-lab' },
      { name: 'AI Essay/Writing Helper', href: '/essay-helper' },
      { name: 'AI Flashcard Builder', href: '/flashcard-builder' },
      { name: 'AI Exam Analyzer', href: '/exam-analyzer' },
      { name: 'AI Lesson/Notes Maker', href: '/lesson-maker' },
      { name: 'AI Plagiarism Checker', href: '/plagiarism-checker' },
      { name: 'AI Grammar & Spell Checker', href: '/grammar-spell-checker' },
      { name: 'AI Readability Score Analyzer', href: '/readability-score-analyzer' },
      { name: 'AI Google Calender', href: '/google-calender' },
      { name: 'AI Google Forms', href: '/google-forms' }
    ]
  },
  {
    category: 'kids',
    label: 'Kids Tools',
    items: [
      { name: 'AI Reading Buddy', href: '/reading-buddy' },
      { name: 'AI Story Creator', href: '/story-creator' },
      { name: 'Math Practice Adventure', href: '/math-adventure' },
      { name: 'AI Spelling & Vocabulary', href: '/spelling-coach' },
      { name: 'Interactive Science Explainer', href: '/science-explainer' },
      { name: 'Homework Scanner (Kids)', href: '/homework-scanner' },
      { name: 'Emotion-Friendly AI Tutor', href: '/emotion-tutor' },
      { name: 'AI Drawing Assistant', href: '/drawing-assistant' },
      { name: 'AI Flashcards with Pictures', href: '/flashcards' },
      { name: "Kids' Safe Chat Mode", href: '/safe-chat' },
      { name: 'Sticker Maker', href: '/sticker-maker' }
    ]
  },
  {
    category: 'text',
    label: 'Text Tools',
    items: [
      { name: 'Case Converter', href: '/case-converter' },
      { name: 'Find and Replace', href: '/find-replace' },
      { name: 'Reverse Text', href: '/reverse-text' },
      { name: 'Text Cleaner', href: '/text-cleaner' },
      { name: 'Remove Duplicates', href: '/remove-duplicates' },
      { name: 'Sort Lines', href: '/sort-lines' },
      { name: 'Difference Checker', href: '/difference-checker' },
      { name: 'Remove Space', href: '/remove-space' },
      { name: 'Code Comment Remover', href: '/code-comment-remover' },
      { name: 'Text Case Inspector', href: '/text-case-inspector' },
      { name: 'HTML Encoder / Decoder', href: '/html-encoder-decoder' },
      { name: 'Text ↔ Binary', href: '/text-to-binary' },
      { name: 'Base64 Encoder / Decoder', href: '/base64' }
    ]
  },
  {
    category: 'dev',
    label: 'Developer Tools',
    items: [
      { name: 'Color Converter', href: '/color-converter' },
      { name: 'JSON Formatter', href: '/json-formatter' },
      { name: 'CSV to JSON Converter', href: '/csv-to-json' },
      { name: 'JSON to CSV Converter', href: '/json-to-csv' },
      { name: 'URL Encoder / Decoder', href: '/url-encoder' },
      { name: 'URL Parser', href: '/url-parser' },
      { name: 'Regex Tester', href: '/regex-tester' },
      { name: 'Number Base Converter', href: '/number-base-converter' }
    ]
  },
  {
    category: 'more',
    label: 'More',
    sections: [
      {
        title: 'PDF Tools',
        items: [
          { name: 'Merge PDF', href: '/merge-pdf' },
          { name: 'Compress PDF', href: '/compress-pdf' },
          { name: 'Split PDF', href: '/split-pdf' },
          { name: 'PDF to Word', href: '/pdf-to-word' },
          { name: 'PDF to JPG', href: '/pdf-to-jpg' },
          { name: 'JPG to PDF', href: '/jpg-to-pdf' },
          { name: 'Add Watermark', href: '/add-watermark' },
          { name: 'Remove Watermark', href: '/remove-watermark' },
          { name: 'Crop PDF', href: '/crop-pdf' },
          { name: 'Compare PDF', href: '/compare-pdf' },
          { name: 'OCR PDF', href: '/ocr-pdf' }
        ]
      },
      {
        title: 'SEO Tools',
        items: [
          { name: 'Slug Generator', href: '/slug-generator' },
          { name: 'SEO Analyzer', href: '/seo-analyzer' },
          { name: 'Privacy Policy Generator', href: '/privacy-policy' },
          { name: 'Robot.txt Generator', href: '/robots-txt' },
          { name: 'Terms of Service Generator', href: '/terms-of-service' },
          { name: 'UTM Link Builder', href: '/utm-builder' },
          { name: 'SEO Content Generator', href: '/seo-content' }
        ]
      },
      {
        title: 'Writing',
        items: [
          { name: 'Word Counter', href: '/word-counter' },
          { name: 'Lorem Ipsum Generator', href: '/lorem-ipsum' },
          { name: 'Readability Test Tool', href: '/readability-test' },
          { name: 'Markdown Editor', href: '/markdown-editor' }
        ]
      },
      {
        title: 'Security & Random',
        items: [
          { name: 'Hash Generator', href: '/hash-generator' },
          { name: 'Password Generator', href: '/password-generator' },
          { name: 'Secure Text Encryptor', href: '/secure-text-encryptor' },
          { name: 'Extract Emails', href: '/extract-emails' },
          { name: 'Typing Speed Test', href: '/typing-speed-test' },
          { name: 'QR Code Generator', href: '/qr-code-generator' },
          { name: 'Bulk Image Resizer', href: '/bulk-image-resizer' },
          { name: 'Image to Vector', href: '/image-to-vector' },
          { name: 'Image to EPS', href: '/image-to-eps' },
          { name: 'Vector to Image', href: '/vector-to-image' },
          { name: 'EPS to Image', href: '/eps-to-image' },
          { name: 'Word Unscrambler', href: '/word-unscrambler-online' }
        ]
      },
      {
        title: 'Calculators',
        items: [
          { name: '% Percentage Calculator', href: '/percentage-calculator' },
          { name: 'Unit Converter', href: '/unit-converter' },
          { name: 'Random Number Generator', href: '/random-number-generator' },
          { name: 'Time Duration Calculator', href: '/time-duration-calculator' }
        ]
      }
    ]
  }
];

// Flatten all tools for easy access
const getAllTools = () => {
  const tools = [];
  menuItems.forEach(menu => {
    if (menu.sections) {
      menu.sections.forEach(section => {
        section.items.forEach(item => {
          if (!item.isButton) {
            tools.push({
              ...item,
              category: menu.label,
              section: section.title
            });
          }
        });
      });
    } else {
      menu.items.forEach(item => {
        if (!item.isButton) {
          tools.push({
            ...item,
            category: menu.label
          });
        }
      });
    }
  });
  return tools;
};

// Get icon color based on tool name (for visual variety)
const getIconColor = (index) => {
  const colors = [
    'bg-yellow-500',
    'bg-red-500',
    'bg-orange-500',
    'bg-purple-500',
    'bg-green-500',
    'bg-blue-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500'
  ];
  return colors[index % colors.length];
};

// Get icon emoji based on tool name
const getIcon = (name) => {
  const iconMap = {
    'Robot': '🤖',
    'Terms': '📜',
    'Slug': '🔗',
    'UTM': '🔗',
    'URL': '🔗',
    'Content': '📄',
    'SEO': '🔍',
    'AI': '🤖',
    'Privacy': '🔒',
    'Password': '🔒',
    'Secure': '🔐',
    'Hash': '🔐',
    'PDF': '📄',
    'JSON': '📋',
    'CSV': '�',
    'Text': '📝',
    'Case': '🔤',
    'Find': '🔍',
    'Replace': '✏️',
    'Cleaner': '✨',
    'Color': '🎨',
    'Drawing': '🎨',
    'Word': '📊',
    'Counter': '🔢',
    'Number': '🔢',
    'Math': '�',
    'QR': '📱',
    'Image': '🖼️',
    'Bulk': '📦',
    'Reading': '📖',
    'Story': '📖',
    'Quiz': '❓',
    'Practice': '✏️',
    'Homework': '📚',
    'Essay': '✍️',
    'Flashcard': '🗂️',
    'Lesson': '📑',
    'Exam': '📝',
    'Spelling': '📝',
    'Science': '🔬',
    'Emotion': '😊',
    'Safe': '🛡️',
    'Unit': '📏',
    'Random': '🎲',
    'Time': '⏰',
    'Percentage': '％',
    'Reverse': '↩️',
    'Remove': '🗑️',
    'Sort': '🔀',
    'Difference': '⚖️',
    'Compare': '⚖️',
    'Merge': '🔀',
    'Compress': '🗜️',
    'Split': '✂️',
    'Crop': '✂️',
    'Watermark': '💧',
    'OCR': '👁️',
    'Markdown': '📝',
    'Extract': '📧',
    'Typing': '⌨️',
    'Lorem': '�'
  };

  for (const [key, emoji] of Object.entries(iconMap)) {
    if (name.includes(key)) {
      return emoji;
    }
  }
  return '🔧'; // Default icon
};

// Get tool description based on tool name
const getToolDescription = (name, href) => {
  const descriptions = {
    '/percentage-calculator': 'Calculate percentages, percent increase, percent decrease, and percentage change',
    '/unit-converter': 'Convert between different units of measurement quickly and accurately',
    '/random-number-generator': 'Generate random numbers within a specified range',
    '/time-duration-calculator': 'Calculate time duration between two dates or times',
    '/essay-helper': 'Get help with essay structure, grammar correction, and writing improvement',
    '/homework-solver': 'Solve homework problems with step-by-step explanations',
    '/practice-generator': 'Generate practice problems for various subjects',
    '/quiz-maker': 'Create quizzes and tests for learning and assessment',
    '/reading-assistant': 'Get assistance with reading comprehension and analysis',
    '/science-lab': 'Simulate science experiments and lab activities',
    '/flashcard-builder': 'Create and study flashcards for effective learning',
    '/exam-analyzer': 'Analyze exam results and identify areas for improvement',
    '/lesson-maker': 'Create structured lessons and educational content',
    '/google-forms': 'Create quizzes with auto-grading, collect feedback, and organize event registrations',
    '/plagiarism-checker': 'Compare your text with a source to check for similarity and ensure original work',
    '/grammar-spell-checker': 'Correct grammar, spelling, punctuation; get errors with explanations and clarity suggestions',
    '/readability-score-analyzer': 'Flesch, Flesch-Kincaid, Gunning Fog, SMOG; problem areas and suggestions',
    '/reading-buddy': 'Interactive reading companion for kids',
    '/story-creator': 'Create engaging stories with AI assistance',
    '/math-adventure': 'Fun math practice games for kids',
    '/spelling-coach': 'Improve spelling and vocabulary skills',
    '/science-explainer': 'Understand science concepts with simple explanations',
    '/homework-scanner': 'Scan and get help with homework problems',
    '/emotion-tutor': 'Emotionally supportive AI tutor for kids',
    '/drawing-assistant': 'Learn to draw with step-by-step guidance',
    '/flashcards': 'Interactive flashcards with pictures for kids',
    '/safe-chat': 'Safe chat mode for kids with content filtering',
    '/case-converter': 'Convert text between different cases (uppercase, lowercase, etc.)',
    '/find-replace': 'Find and replace text in your documents',
    '/reverse-text': 'Reverse the order of characters in text',
    '/text-cleaner': 'Clean and format text by removing unwanted characters',
    '/remove-duplicates': 'Remove duplicate lines or entries from text',
    '/sort-lines': 'Sort lines of text alphabetically or numerically',
    '/difference-checker': 'Find differences between two texts',
    '/remove-space': 'Remove spaces from text',
    '/code-comment-remover': 'Remove comments from code in JavaScript, Python, HTML, CSS, and more',
    '/text-case-inspector': 'Detect camelCase, PascalCase, snake_case, kebab-case, and other text case patterns',
    '/html-encoder-decoder': 'Convert special characters to HTML entities and decode them back',
    '/text-to-binary': 'Convert plain text to binary code and binary back to human-readable text',
    '/color-converter': 'Convert colors between different formats (RGB, HEX, HSL)',
    '/json-formatter': 'Format and validate JSON data',
    '/csv-to-json': 'Convert CSV files to JSON format',
    '/json-to-csv': 'Convert JSON data to CSV format',
    '/url-encoder': 'Encode and decode URL strings',
    '/url-parser': 'Parse and analyze URL components',
    '/base64': 'Encode and decode Base64 strings',
    '/regex-tester': 'Test and debug regular expressions',
    '/number-base-converter': 'Convert numbers between different bases',
    '/merge-pdf': 'Merge multiple PDF files into one',
    '/compress-pdf': 'Reduce PDF file size while maintaining quality',
    '/split-pdf': 'Split PDF files into separate documents',
    '/pdf-to-word': 'Convert PDF files to Word documents',
    '/pdf-to-jpg': 'Convert PDF pages to JPG images',
    '/jpg-to-pdf': 'Convert JPG images to PDF files',
    '/add-watermark': 'Add watermarks to PDF documents',
    '/remove-watermark': 'Try to remove faint watermarks from PDF or image files',
    '/crop-pdf': 'Crop PDF pages to remove unwanted margins',
    '/compare-pdf': 'Compare two PDF files and find differences',
    '/ocr-pdf': 'Extract text from PDF images using OCR',
    '/slug-generator': 'Generate SEO-friendly URL slugs',
    '/seo-analyzer': 'Analyze website SEO and get optimization suggestions',
    '/privacy-policy': 'Generate privacy policy documents',
    '/robots-txt': 'Generate robots.txt files for websites',
    '/terms-of-service': 'Generate terms of service documents',
    '/utm-builder': 'Build UTM tracking links for marketing campaigns',
    '/seo-content': 'Generate SEO-optimized content',
    '/word-counter': 'Count words, characters, and sentences in text',
    '/lorem-ipsum': 'Generate Lorem Ipsum placeholder text',
    '/readability-test': 'Test text readability and get improvement suggestions',
    '/markdown-editor': 'Edit and preview Markdown documents',
    '/hash-generator': 'Generate hash values for text (MD5, SHA, etc.)',
    '/password-generator': 'Generate secure random passwords',
    '/secure-text-encryptor': 'Encrypt and decrypt text securely',
    '/extract-emails': 'Extract email addresses from text',
    '/typing-speed-test': 'Test your typing speed and accuracy',
    '/qr-code-generator': 'Generate QR codes for URLs and text',
    '/bulk-image-resizer': 'Resize multiple images at once',
    '/image-to-vector': 'Convert images into scalable SVG vector format online',
    '/image-to-eps': 'Convert images into professional EPS format for printing',
    '/vector-to-image': 'Convert SVG vector files to PNG, JPG, or WebP images',
    '/eps-to-image': 'Convert EPS files to PNG, JPG, or WebP for easy sharing',
    '/word-unscrambler-online': 'Unscramble letters to find all possible words for word games',
    '/ai-assistant': 'Chat with AI assistant for various tasks'
  };

  return descriptions[href] || `Explore ${name.toLowerCase()} tool for your needs`;
};

const RelatedTools = ({ currentToolHref, currentCategory, currentSection }) => {
  const { menus, hiddenHrefs, disabledHrefs } = useSiteNavigation();
  // Leave out tools hidden or disabled in the admin panel and use their current names.
  const liveNames = new Map(flattenAllMenuItems(menus).map((tool) => [tool.href, tool.name]));
  const allTools = getAllTools()
    .filter((tool) => !hiddenHrefs.has(tool.href) && !disabledHrefs.has(tool.href))
    .map((tool) => (liveNames.has(tool.href) ? { ...tool, name: liveNames.get(tool.href) } : tool));
  const currentPath = currentToolHref || window.location.pathname;

  // Tools chosen for this page in the admin panel, in that order; empty lists stay automatic.
  const chosen = useRelatedTools(currentPath);
  const toolByHref = new Map([...flattenAllMenuItems(menus), ...allTools].map((tool) => [tool.href, tool]));
  const toChosenTools = (hrefs) =>
    hrefs
      .filter((href) => href !== currentPath && !hiddenHrefs.has(href) && !disabledHrefs.has(href))
      .map((href) => toolByHref.get(href))
      .filter(Boolean);
  const chosenRelevant = toChosenTools(chosen.relevant);
  const chosenMore = toChosenTools(chosen.more);

  // Auto-detect category and section if not provided
  const detectCategoryAndSection = () => {
    if (currentCategory && currentSection) {
      return { category: currentCategory, section: currentSection };
    }

    const currentTool = allTools.find(tool => tool.href === currentPath);
    if (currentTool) {
      return {
        category: currentCategory || currentTool.category,
        section: currentSection || currentTool.section
      };
    }

    return { category: currentCategory, section: currentSection };
  };

  const { category, section } = detectCategoryAndSection();

  // Get relevant tools (same category or section)
  const getRelevantTools = () => {
    const relevant = allTools.filter(tool => {
      if (tool.href === currentPath) return false; // Exclude current tool
      if (chosenMore.some((item) => item.href === tool.href)) return false;

      if (section) {
        return tool.section === section;
      } else if (category) {
        return tool.category === category;
      }
      return false;
    });

    // Shuffle and limit to 8
    return relevant.sort(() => Math.random() - 0.5).slice(0, 8);
  };

  // Get more tools (popular/general tools, excluding current and relevant)
  const getMoreTools = () => {
    const relevantHrefs = relevantTools.map(t => t.href);
    const more = allTools.filter(tool => {
      return tool.href !== currentPath && !relevantHrefs.includes(tool.href);
    });

    // Shuffle and limit to 8
    return more.sort(() => Math.random() - 0.5).slice(0, 8);
  };

  const relevantTools = chosenRelevant.length > 0 ? chosenRelevant : getRelevantTools();
  const moreTools = chosenMore.length > 0 ? chosenMore : getMoreTools();

  const ToolCard = ({ tool, index }) => {
    const isReactRoute = tool.href.startsWith('/') && !tool.href.endsWith('.html');
    const LinkComponent = isReactRoute ? Link : 'a';
    const linkProps = isReactRoute ? { to: tool.href } : { href: tool.href };

    return (
      <LinkComponent
        {...linkProps}
        className="block w-full bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 hover:shadow-xl transition-all hover:-translate-y-1.5 no-underline group h-full relative overflow-hidden"
      >
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${getIconColor(index).replace('bg-', 'bg-')} opacity-60`}></div>
        <div className="flex items-start gap-4 h-full relative z-10">
          <div className={`${getIconColor(index)} rounded-xl w-12 h-12 flex items-center justify-center flex-shrink-0 text-white text-2xl shadow-md group-hover:scale-110 transition-transform duration-300`}>
            {getIcon(tool.name)}
          </div>
          <div className="flex-1 min-w-0 flex flex-col">
            <h3 className="font-bold text-[var(--fg)] mb-1.5 text-sm sm:text-base group-hover:text-[var(--accent)] transition-colors tracking-tight">
              {tool.name}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--muted)] line-clamp-2 flex-1 leading-relaxed opacity-80">
              {getToolDescription(tool.name, tool.href)}
            </p>
          </div>
        </div>
      </LinkComponent>
    );
  };

  if (relevantTools.length === 0 && moreTools.length === 0) {
    return null;
  }

  return (
    <div className="w-full space-y-12 pb-8">
      {/* Relevant Tools Section */}
      {relevantTools.length > 0 && (
        <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#667eea] to-[#764ba2]"></div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)] text-xl font-black">
              ✦
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] tracking-tight">
                Relevant Tools
              </h2>
              <p className="text-sm sm:text-base text-[var(--muted)] opacity-70">
                Explore more tools in this category
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr mt-8">
            {relevantTools.map((tool, index) => (
              <ToolCard key={tool.href} tool={tool} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* More Tools You Like Section */}
      {moreTools.length > 0 && (
        <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#764ba2] to-[#667eea]"></div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)] text-xl font-black">
              ❤
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] tracking-tight">
                More Tools You Like
              </h2>
              <p className="text-sm sm:text-base text-[var(--muted)] opacity-70">
                Discover other popular tools
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr mt-8">
            {moreTools.map((tool, index) => (
              <ToolCard key={tool.href} tool={tool} index={index} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default RelatedTools;

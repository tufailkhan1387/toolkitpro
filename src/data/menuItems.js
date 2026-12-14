export const DROPDOWN_TOOL_LIMIT = 5;
/** Fewer tools per category inside the "More" mega-menu */
export const MORE_DROPDOWN_TOOL_LIMIT = 3;

/**
 * Static fallback for the tool catalog. The live catalog comes from the admin panel
 * (GET /api/site/navigation) and is seeded from this list by `npm run seed:tools`.
 * Categories are listed in display order; `inMainNav` categories are top-level navbar
 * tabs and the rest appear under "More".
 */

export const menuItems = [
  {
    category: 'ai',
    label: 'Toolkit Pro AI',
    shortLabel: 'PRO AI',
    inMainNav: true,
    description:
      'Access our advanced AI Tools Kit with powerful AI solutions designed to automate workflows, boost productivity, and simplify everyday tasks.',
    accentColor: '#8b5cf6',
    items: [
      { name: 'AI Chat Assistant', href: '/ai-assistant' },
      { name: 'AI Homework Solver', href: '/homework-solver' },
      { name: 'AI Quiz Maker', href: '/quiz-maker' }
    ]
  },

  {
    category: 'ai-tools',
    label: 'AI Tools',
    shortLabel: 'AI Tools',
    inMainNav: true,
    metaTitle: 'AI Tools for Free Online | Powerful AI Tools Collection',
    description:
      'Explore powerful AI tools to help you write, study, create, analyze, and work smarter. Use free AI tools online for everyday tasks and productivity.',
    accentColor: '#3b82f6',
    items: [
      { name: 'AI Contract Analyzer', href: '/contract-analyzer' },
      { name: 'AI Practice Generator', href: '/practice-generator' },
      { name: 'AI Reading Assistant', href: '/reading-assistant' },
      { name: 'AI Science Lab', href: '/science-lab' },
      { name: 'AI Essay Writer', href: '/essay-helper' },
      { name: 'AI Flashcard Builder', href: '/flashcard-builder' },
      { name: 'AI Exam Analyzer', href: '/exam-analyzer' },
      { name: 'AI Lesson and Notes Maker', href: '/lesson-maker' },
      { name: 'AI Plagiarism Checker', href: '/plagiarism-checker' },
      { name: 'AI Grammar Checker', href: '/grammar-spell-checker' },
      { name: 'AI Readability Score Analyzer', href: '/readability-score-analyzer' },
      { name: 'AI Google Calendar', href: '/google-calender' },
      { name: 'AI Google Forms', href: '/google-forms' },
      { name: 'AI Reading Buddy', href: '/reading-buddy' },
      { name: 'AI Story Creator', href: '/story-creator' },
      { name: 'Interactive Science Explainer', href: '/science-explainer' },
      { name: 'Emotion Friendly Tutor AI', href: '/emotion-tutor' },
      { name: 'AI Drawing Assistant', href: '/drawing-assistant' },
      { name: 'AI Flashcard With Picture', href: '/flashcards' },
      { name: 'Kids Safe Chat Mode', href: '/safe-chat' }
    ]
  },

  {
    category: 'kids-education',
    label: 'Kids & Education Tools',
    shortLabel: 'Kids & Education',
    inMainNav: true,
    description:
      'Explore interactive Education Tools and Student Tools that support learning, homework, quizzes, and classroom success.',
    accentColor: '#f97316',
    items: [
      { name: 'Math Practice Adventure', href: '/math-adventure' },
      { name: 'AI Spelling & Vocabulary', href: '/spelling-coach' },
      { name: 'Homework Scanner (Kids)', href: '/homework-scanner' },
      { name: 'Word Unscrambler', href: '/word-unscrambler-online' },
      { name: 'Percentage Calculator', href: '/percentage-calculator' },
      { name: 'Unit Converter', href: '/unit-converter' },
      { name: 'Random Number Generator', href: '/random-number-generator' },
      { name: 'Time Duration Calculator', href: '/time-duration-calculator' }
    ]
  },

  {
    category: 'dev',
    label: 'Developer Tools',
    shortLabel: 'Developer',
    inMainNav: true,
    description:
      'Build faster with professional Development Tools for coding, debugging, formatting, API testing, and data conversion.',
    accentColor: '#6366f1',
    items: [
      { name: 'Code Comment Remover', href: '/code-comment-remover' },
      { name: 'HTML Encoder / Decoder', href: '/html-encoder-decoder' },
      { name: 'Text to Binary', href: '/text-to-binary' },
      { name: 'Base64 Encoder / Decoder', href: '/base64' },
      { name: 'JSON Formatter', href: '/json-formatter' },
      { name: 'CSV To JSON', href: '/csv-to-json' },
      { name: 'JSON TO CSV', href: '/json-to-csv' },
      { name: 'URL Encoder / Decoder', href: '/url-encoder' },
      { name: 'URL Parser', href: '/url-parser' },
      { name: 'Regex Tester', href: '/regex-tester' },
      { name: 'Number Base Converter', href: '/number-base-converter' },
      { name: 'Markdown Editor', href: '/markdown-editor' },
      { name: 'Hash Generator', href: '/hash-generator' }
    ]
  },

  {
    category: 'text',
    label: 'Text Tools',
    shortLabel: 'Text',
    inMainNav: true,
    description:
      'Improve your content with powerful Text Tools and Text Editing Tools for formatting, cleaning, converting, and optimizing text.',
    accentColor: '#14b8a6',
    items: [
      { name: 'Case Converter', href: '/case-converter' },
      { name: 'Find & Replace', href: '/find-replace' },
      { name: 'Text Cleaner', href: '/text-cleaner' },
      { name: 'Remove Duplicate', href: '/remove-duplicates' },
      { name: 'Sort Lines', href: '/sort-lines' },
      { name: 'Difference Checker', href: '/difference-checker' },
      { name: 'Remove Space', href: '/remove-space' },
      { name: 'Text Case Inspector', href: '/text-case-inspector' },
      { name: 'Word Counter', href: '/word-counter' },
      { name: 'Lorem Ipsum', href: '/lorem-ipsum' },
      { name: 'Readability Test', href: '/readability-test' }
    ]
  },

  {
    category: 'pdf',
    label: 'PDF Tools',
    shortLabel: 'PDF',
    description:
      'Use our Free PDF Tool collection with PDF Edit Tools Free to merge, split, compress, convert, and edit PDF files online.',
    accentColor: '#ef4444',
    items: [
      { name: 'Merge PDF', href: '/merge-pdf' },
      { name: 'Compress PDF', href: '/compress-pdf' },
      { name: 'Split PDF', href: '/split-pdf' },
      { name: 'PDF TO WORD', href: '/pdf-to-word' },
      { name: 'PDF TO JPG', href: '/pdf-to-jpg' },
      { name: 'JPG TO PDF', href: '/jpg-to-pdf' },
      { name: 'Add Watermark', href: '/add-watermark' },
      { name: 'Remove Watermark', href: '/remove-watermark' },
      { name: 'Crop PDF', href: '/crop-pdf' },
      { name: 'Compare PDF', href: '/compare-pdf' },
      { name: 'OCR PDF', href: '/ocr-pdf' },
      { name: 'Sign PDF', href: '/sign-pdf' },
      { name: 'Rotate PDF', href: '/rotate-pdf' },
      { name: 'Protect PDF', href: '/protect-pdf' },
      { name: 'Redact PDF', href: '/redact-pdf' },
      { name: 'Organize PDF', href: '/organize-pdf' },
      { name: 'Edit PDF', href: '/edit-pdf' },
      { name: 'Add Page Number', href: '/add-page-numbers' },
      { name: 'Repair PDF', href: '/repair-pdf' },
      { name: 'Unlock PDF', href: '/unlock-pdf' },
      { name: 'Word To PDF', href: '/word-to-pdf' }
    ]
  },

  {
    category: 'image',
    label: 'Image Tools',
    shortLabel: 'Image',
    description:
      'Enhance your workflow with our Online Image Tool collection for resizing, compressing, converting, and optimizing images.',
    accentColor: '#ec4899',
    items: [
      { name: 'Bulk Image Resize', href: '/bulk-image-resizer' },
      { name: 'Image to Vector', href: '/image-to-vector' },
      { name: 'Image to EPS', href: '/image-to-eps' },
      { name: 'Vector to Image', href: '/vector-to-image' },
      { name: 'EPS to Image', href: '/eps-to-image' },
      { name: 'Sticker Maker', href: '/sticker-maker' },
      { name: 'Color Converter', href: '/color-converter' }
    ]
  },

  {
    category: 'seo',
    label: 'SEO Tools',
    shortLabel: 'SEO',
    description:
      'Grow your website with our Free SEO Tool collection, including an All in One SEO Tool for optimization, analysis, and content improvement.',
    accentColor: '#0d9488',
    items: [
      { name: 'Slug Generator', href: '/slug-generator' },
      { name: 'SEO Analyzer', href: '/seo-analyzer' },
      { name: 'Robots TXT', href: '/robots-txt' },
      { name: 'UTM Builder', href: '/utm-builder' },
      { name: 'SEO Content', href: '/seo-content' }
    ]
  },

  {
    category: 'utility',
    label: 'Utility Tools',
    shortLabel: 'Utility',
    description:
      'Complete everyday tasks faster with practical Utility Tools for calculations, conversions, generators, and productivity.',
    accentColor: '#22c55e',
    items: [
      { name: 'Extract Emails', href: '/extract-emails' },
      { name: 'Typing Speed Test', href: '/typing-speed-test' },
      { name: 'QR Code Generator', href: '/qr-code-generator' }
    ]
  },

  {
    category: 'website-legal',
    label: 'Website & Legal Tools',
    shortLabel: 'Legal',
    description:
      'Create professional documents using our Legal Tools and Legal AI Tools for policies, contracts, disclaimers, and agreements.',
    accentColor: '#64748b',
    items: [
      { name: 'Privacy Policy Generator', href: '/privacy-policy' },
      { name: 'Terms of Service Generator', href: '/terms-of-service' }
    ]
  },

  {
    category: 'security',
    label: 'Security Tools',
    shortLabel: 'Security',
    description:
      'Protect your data with reliable Online Security Tools for password generation, encryption, hashing, and privacy management.',
    accentColor: '#dc2626',
    items: [
      { name: 'Password Generator', href: '/password-generator' },
      { name: 'Secure Text Encryptor', href: '/secure-text-encryptor' }
    ]
  }
];

export function getCategoryToolsPath(category) {
  return `/tools/${category}`;
}

export function getMainNavbarItems(menus = menuItems) {
  return menus.filter((m) => m.inMainNav);
}

export function getMoreNavbarItems(menus = menuItems) {
  return menus.filter((m) => !m.inMainNav);
}

export function getCategoryBySlug(category, menus = menuItems) {
  return menus.find((menu) => menu.category === category);
}

export function flattenMenuTools(menu) {
  if (menu.sections) {
    return menu.sections.flatMap((section) =>
      section.items.map((item) => ({ ...item, section: section.title }))
    );
  }
  return menu.items.map((item) => ({ ...item }));
}

export function flattenAllMenuItems(menus = menuItems) {
  return menus.flatMap((menu) => {
    if (menu.sections) {
      return menu.sections.flatMap((section) =>
        section.items.map((item) => ({
          ...item,
          category: menu.label,
          section: section.title
        }))
      );
    }
    return menu.items.map((item) => ({ ...item, category: menu.label }));
  });
}

export function getDropdownPreview(menu, limit = DROPDOWN_TOOL_LIMIT) {
  const tools = flattenMenuTools(menu);
  return {
    preview: tools.slice(0, limit),
    hasMore: tools.length > limit,
    total: tools.length
  };
}

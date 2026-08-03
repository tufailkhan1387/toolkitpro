import {
  FiFileText, FiCode, FiTool, FiImage, FiLock, FiUnlock, FiLink, FiSearch,
  FiEdit, FiFile, FiLayers, FiScissors, FiMinimize, FiDroplet,
  FiColumns, FiGrid, FiHash, FiCpu, FiMessageSquare, FiTrendingUp, FiMaximize,
  FiType, FiList, FiShuffle, FiClock, FiPercent, FiSettings, FiBox, FiLayout,
  FiDatabase, FiCloud, FiServer, FiShield, FiKey, FiZap, FiStar, FiAward, FiFlag,
  FiCompass, FiCrosshair, FiPenTool, FiCopy, FiClipboard, FiPaperclip, FiFolder,
  FiBook, FiBookmark, FiTag, FiBriefcase, FiCalendar, FiGlobe, FiWifi, FiMonitor, FiPrinter
} from 'react-icons/fi';

const fallbackIcons = [
  FiSettings, FiBox, FiLayout, FiDatabase, FiCloud, FiServer, FiShield, FiKey, FiZap, FiStar,
  FiAward, FiFlag, FiCompass, FiCrosshair, FiPenTool, FiCopy, FiClipboard, FiPaperclip, FiFolder,
  FiBook, FiBookmark, FiTag, FiBriefcase, FiCalendar, FiGlobe, FiWifi, FiMonitor, FiPrinter
];

export const getCategoryIcon = (category) => {
  const lower = category.toLowerCase();
  if (lower.includes('pdf')) return FiFileText;
  if (lower.includes('image')) return FiImage;
  if (lower.includes('seo')) return FiTrendingUp;
  if (lower.includes('utility')) return FiTool;
  if (lower.includes('legal')) return FiShield;
  if (lower.includes('security')) return FiLock;
  if (lower.includes('dev')) return FiCode;
  if (lower.includes('text')) return FiType;
  if (lower.includes('ai')) return FiZap;
  if (lower.includes('kids') || lower.includes('edu')) return FiBook;
  return FiFolder;
};

export const getToolIcon = (name) => {
  const lower = name.toLowerCase();
  let IconComponent = null;

  // PDF & Documents
  if (lower.includes('pdf')) {
    if (lower.includes('merge')) IconComponent = FiLayers;
    else if (lower.includes('split')) IconComponent = FiScissors;
    else if (lower.includes('compress')) IconComponent = FiMinimize;
    else if (lower.includes('word')) IconComponent = FiFileText;
    else if (lower.includes('jpg') || lower.includes('image')) IconComponent = FiImage;
    else if (lower.includes('protect') || lower.includes('lock')) IconComponent = FiLock;
    else if (lower.includes('unlock')) IconComponent = FiUnlock;
    else if (lower.includes('watermark')) IconComponent = FiDroplet;
    else if (lower.includes('repair')) IconComponent = FiTool;
    else if (lower.includes('ocr')) IconComponent = FiMaximize;
    else if (lower.includes('compare')) IconComponent = FiColumns;
    else if (lower.includes('sign')) IconComponent = FiPenTool;
    else if (lower.includes('organize')) IconComponent = FiGrid;
    else IconComponent = FiFileText;
  }
  // Code & Dev
  else if (lower.includes('html') || lower.includes('xml')) IconComponent = FiCode;
  else if (lower.includes('json')) IconComponent = FiCode;
  else if (lower.includes('base64')) IconComponent = FiHash;
  else if (lower.includes('binary')) IconComponent = FiCpu;
  else if (lower.includes('comment')) IconComponent = FiMessageSquare;
  // SEO & Web
  else if (lower.includes('seo') || lower.includes('analyzer')) IconComponent = FiTrendingUp;
  else if (lower.includes('slug') || lower.includes('url')) IconComponent = FiLink;
  else if (lower.includes('qr')) IconComponent = FiMaximize;
  // Text
  else if (lower.includes('case')) IconComponent = FiType;
  else if (lower.includes('word counter') || lower.includes('count')) IconComponent = FiList;
  else if (lower.includes('unscramble')) IconComponent = FiShuffle;
  // Time / Calculators
  else if (lower.includes('time') || lower.includes('duration')) IconComponent = FiClock;
  else if (lower.includes('percentage') || lower.includes('calculator') || lower.includes('unit')) IconComponent = FiPercent;

  if (!IconComponent) {
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    IconComponent = fallbackIcons[hash % fallbackIcons.length];
  }

  return IconComponent;
};

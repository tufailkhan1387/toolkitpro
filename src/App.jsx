import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import SeoOverrides from './components/SeoOverrides';
import SeoRedirect from './components/SeoRedirect';
import { useSiteNavigation } from './context/siteNavigation';
import SiteNavigationProvider from './context/SiteNavigationProvider';
import { useSiteSeo } from './context/siteSeo';
import SiteSeoProvider from './context/SiteSeoProvider';

// Lazy loaded components
const Home = lazy(() => import('./components/Home'));
const AIAssistant = lazy(() => import('./components/AIAssistant'));
const HomeworkSolver = lazy(() => import('./components/HomeworkSolver'));
const PracticeGenerator = lazy(() => import('./components/PracticeGenerator'));
const QuizMaker = lazy(() => import('./components/QuizMaker'));
const ReadingAssistant = lazy(() => import('./components/ReadingAssistant'));
const ScienceLab = lazy(() => import('./components/ScienceLab'));
const EssayHelper = lazy(() => import('./components/EssayHelper'));
const FlashcardBuilder = lazy(() => import('./components/FlashcardBuilder'));
const ExamAnalyzer = lazy(() => import('./components/ExamAnalyzer'));
const LessonMaker = lazy(() => import('./components/LessonMaker'));
const PlagiarismChecker = lazy(() => import('./components/PlagiarismChecker'));
const GrammarSpellChecker = lazy(() => import('./components/GrammarSpellChecker'));
const ReadabilityScoreAnalyzer = lazy(() => import('./components/ReadabilityScoreAnalyzer'));
const ReadingBuddy = lazy(() => import('./components/ReadingBuddy'));
const StoryCreator = lazy(() => import('./components/StoryCreator'));
const MathAdventure = lazy(() => import('./components/MathAdventure'));
const SpellingCoach = lazy(() => import('./components/SpellingCoach'));
const ScienceExplainer = lazy(() => import('./components/ScienceExplainer'));
const HomeworkScanner = lazy(() => import('./components/HomeworkScanner'));
const EmotionTutor = lazy(() => import('./components/EmotionTutor'));
const DrawingAssistant = lazy(() => import('./components/DrawingAssistant'));
const KidsFlashcards = lazy(() => import('./components/KidsFlashcards'));
const SafeChat = lazy(() => import('./components/SafeChat'));
const StickerMaker = lazy(() => import('./components/StickerMaker'));
const CaseConverter = lazy(() => import('./components/CaseConverter'));
const FindReplace = lazy(() => import('./components/FindReplace'));
const ReverseText = lazy(() => import('./components/ReverseText'));
const TextCleaner = lazy(() => import('./components/TextCleaner'));
const RemoveDuplicates = lazy(() => import('./components/RemoveDuplicates'));
const SortLines = lazy(() => import('./components/SortLines'));
const DifferenceChecker = lazy(() => import('./components/DifferenceChecker'));
const RemoveSpace = lazy(() => import('./components/RemoveSpace'));
const CodeCommentRemover = lazy(() => import('./components/CodeCommentRemover'));
const TextCaseInspector = lazy(() => import('./components/TextCaseInspector'));
const HtmlEnCoderDecoder = lazy(() => import('./components/HtmlEnCoderDecoder'));
const TextToBinary = lazy(() => import('./components/TextToBinary'));

const ColorConverter = lazy(() => import('./components/ColorConverter'));
const JSONFormatter = lazy(() => import('./components/JSONFormatter'));
const CSVToJSON = lazy(() => import('./components/CSVToJSON'));
const JSONToCSV = lazy(() => import('./components/JSONToCSV'));
const URLEncoder = lazy(() => import('./components/URLEncoder'));
const URLParser = lazy(() => import('./components/URLParser'));
const Base64 = lazy(() => import('./components/Base64'));
const RegexTester = lazy(() => import('./components/RegexTester'));
const NumberBaseConverter = lazy(() => import('./components/NumberBaseConverter'));
const SlugGenerator = lazy(() => import('./components/SlugGenerator'));
const SEOAnalyzer = lazy(() => import('./components/SEOAnalyzer'));
const PrivacyPolicy = lazy(() => import('./components/PrivacyPolicy'));
const RobotsTxt = lazy(() => import('./components/RobotsTxt'));
const TermsOfService = lazy(() => import('./components/TermsOfService'));
const UTMBuilder = lazy(() => import('./components/UTMBuilder'));
const SEOContent = lazy(() => import('./components/SEOContent'));
const WordCounter = lazy(() => import('./components/WordCounter'));
const LoremIpsum = lazy(() => import('./components/LoremIpsum'));
const ReadabilityTest = lazy(() => import('./components/ReadabilityTest'));
const MarkdownEditor = lazy(() => import('./components/MarkdownEditor'));
const HashGenerator = lazy(() => import('./components/HashGenerator'));
const PasswordGenerator = lazy(() => import('./components/PasswordGenerator'));
const SecureTextEncryptor = lazy(() => import('./components/SecureTextEncryptor'));
const ExtractEmails = lazy(() => import('./components/ExtractEmails'));
const TypingSpeedTest = lazy(() => import('./components/TypingSpeedTest'));
const QRCodeGenerator = lazy(() => import('./components/QRCodeGenerator'));
const BulkImageResizer = lazy(() => import('./components/BulkImageResizer'));
const WordUnscrambler = lazy(() => import('./components/WordUnscrambler'));
const PercentageCalculator = lazy(() => import('./components/PercentageCalculator'));
const UnitConverter = lazy(() => import('./components/UnitConverter'));
const RandomNumberGenerator = lazy(() => import('./components/RandomNumberGenerator'));
const TimeDurationCalculator = lazy(() => import('./components/TimeDurationCalculator'));
const MergePDF = lazy(() => import('./components/MergePDF'));
const CompressPDF = lazy(() => import('./components/CompressPDF'));
const SplitPDF = lazy(() => import('./components/SplitPDF'));
const PDFToWord = lazy(() => import('./components/PDFToWord'));
const PDFToJPG = lazy(() => import('./components/PDFToJPG'));
const JPGToPDF = lazy(() => import('./components/JPGToPDF'));
const AddWatermark = lazy(() => import('./components/AddWatermark'));
const RemoveWatermark = lazy(() => import('./components/RemoveWatermark'));
const ImageToVector = lazy(() => import('./components/ImageToVector'));
const ImageToEPS = lazy(() => import('./components/ImageToEPS'));
const VectorToImage = lazy(() => import('./components/VectorToImage'));
const EpsToImage = lazy(() => import('./components/EpsToImage'));
const CropPDF = lazy(() => import('./components/CropPDF'));
const ComparePDF = lazy(() => import('./components/ComparePDF'));
const OCRPDF = lazy(() => import('./components/OCRPDF'));
const SignPDF = lazy(() => import('./components/SignPDF'));
const RotatePDF = lazy(() => import('./components/RotatePDF'));
const ProtectPDF = lazy(() => import('./components/ProtectPDF'));
const RedactPDF = lazy(() => import('./components/RedactPDF'));
const OrganizePDF = lazy(() => import('./components/OrganizePDF'));
const EditPDF = lazy(() => import('./components/EditPDF'));
const AddPageNumbers = lazy(() => import('./components/AddPageNumbers'));
const RepairPDF = lazy(() => import('./components/RepairPDF'));
const UnlockPDF = lazy(() => import('./components/UnlockPDF'));
const WordToPDF = lazy(() => import('./components/WordToPDF'));
const About = lazy(() => import('./components/About'));
const CategoryTools = lazy(() => import('./components/CategoryTools'));
const Contact = lazy(() => import('./components/Contact'));
const Blog = lazy(() => import('./components/Blog'));
const BlogPost = lazy(() => import('./components/BlogPost'));
const NotFound = lazy(() => import('./components/NotFound'));
const GoogleCalender = lazy(() => import('./components/GoogleCalender'));
const GoogleForms = lazy(() => import('./components/GoogleForms'));
const ContractAnalyzer = lazy(() => import('./components/ContractAnalyzer'));
const AdminLogin = lazy(() => import('./components/admin/AdminLogin'));
const AdminLogout = lazy(() => import('./components/admin/AdminLogout'));
const AdminProtectedRoute = lazy(() => import('./components/admin/AdminProtectedRoute'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const AdminReferrals = lazy(() => import('./components/admin/AdminReferrals'));
const AdminReferralForm = lazy(() => import('./components/admin/AdminReferralForm'));
const AdminReferralDetail = lazy(() => import('./components/admin/AdminReferralDetail'));
const AdminLeads = lazy(() => import('./components/admin/AdminLeads'));
const AdminRoleGate = lazy(() => import('./components/admin/AdminRoleGate'));
const AdminUsers = lazy(() => import('./components/admin/AdminUsers'));
const AdminAuditLogs = lazy(() => import('./components/admin/AdminAuditLogs'));
const AdminTools = lazy(() => import('./components/admin/AdminTools'));
const AdminSeo = lazy(() => import('./components/admin/AdminSeo'));
const AdminBlog = lazy(() => import('./components/admin/AdminBlog'));
const AdminBlogEditor = lazy(() => import('./components/admin/AdminBlogEditor'));
const AdminFaqs = lazy(() => import('./components/admin/AdminFaqs'));
const AdminPages = lazy(() => import('./components/admin/AdminPages'));
const AdminPageEditor = lazy(() => import('./components/admin/AdminPageEditor'));
const ReferralLogin = lazy(() => import('./components/referral/ReferralLogin'));
const ReferralLogout = lazy(() => import('./components/referral/ReferralLogout'));
const ReferralProtectedRoute = lazy(() => import('./components/referral/ReferralProtectedRoute'));
const ReferralLayout = lazy(() => import('./components/referral/ReferralLayout'));
const ReferralDashboard = lazy(() => import('./components/referral/ReferralDashboard'));
const ReferralLeads = lazy(() => import('./components/referral/ReferralLeads'));
const LeadForm = lazy(() => import('./components/LeadForm'));

// Scroll to top and update canonical on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });

    // Update canonical link globally
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    const canonicalUrl = window.location.origin + pathname;
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonicalUrl;
      document.getElementsByTagName('head')[0].appendChild(canonicalLink);
    }
  }, [pathname]);
  return null;
};

// Component to handle .html redirects and 404 for other unmatched routes
const CatchAllRoute = () => {
  const location = useLocation();
  const pathname = location.pathname;

  // If path ends with .html, redirect to clean URL
  if (pathname.endsWith('.html')) {
    const cleanPath = pathname.slice(0, -5); // Remove '.html'
    return <Navigate to={cleanPath} replace />;
  }

  // Otherwise, show 404
  return <NotFound />;
};

function AppContent() {
  const { pathname } = useLocation();
  const { disabledHrefs } = useSiteNavigation();
  const { redirects } = useSiteSeo();
  const redirect = redirects[pathname];
  const isReferralModuleRoute = pathname.startsWith('/admin') || pathname.startsWith('/referral') || pathname.startsWith('/lead-form');

  return (
    <>
      <ScrollToTop />
      <SeoOverrides />
      {!isReferralModuleRoute && <Navbar />}
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-[#667eea] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[var(--fg)] font-bold animate-pulse">Loading...</p>
          </div>
        </div>
      }>
        {/* Redirects from the admin panel win; tools disabled there show the 404 page. */}
        {redirect ? <SeoRedirect to={redirect.to} /> : disabledHrefs.has(pathname) ? <NotFound /> : (
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/logout" element={<AdminLogout />} />
          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminLayout />
              </AdminProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="pages" element={<AdminPages />} />
            <Route path="pages/edit" element={<AdminPageEditor />} />
            <Route element={<AdminRoleGate roles={['super_admin', 'admin']} />}>
              <Route path="referrals" element={<AdminReferrals />} />
              <Route path="referrals/create" element={<AdminReferralForm />} />
              <Route path="referrals/edit/:id" element={<AdminReferralForm />} />
              <Route path="referrals/:id" element={<AdminReferralDetail />} />
              <Route path="leads" element={<AdminLeads />} />
            </Route>
            <Route element={<AdminRoleGate roles={['super_admin', 'admin', 'editor']} />}>
              <Route path="tools" element={<AdminTools />} />
              <Route path="blog" element={<AdminBlog />} />
              <Route path="blog/new" element={<AdminBlogEditor />} />
              <Route path="blog/:id" element={<AdminBlogEditor />} />
              <Route path="faqs" element={<AdminFaqs />} />
            </Route>
            <Route element={<AdminRoleGate roles={['super_admin', 'admin', 'seo_manager']} />}>
              <Route path="seo" element={<AdminSeo />} />
            </Route>
            <Route element={<AdminRoleGate roles={['super_admin']} />}>
              <Route path="users" element={<AdminUsers />} />
              <Route path="audit-logs" element={<AdminAuditLogs />} />
            </Route>
          </Route>
          <Route path="/referral/login" element={<ReferralLogin />} />
          <Route path="/referral/logout" element={<ReferralLogout />} />
          <Route
            path="/referral"
            element={
              <ReferralProtectedRoute>
                <ReferralLayout />
              </ReferralProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/referral/dashboard" replace />} />
            <Route path="dashboard" element={<ReferralDashboard />} />
            <Route path="leads" element={<ReferralLeads />} />
          </Route>
          <Route path="/lead-form" element={<LeadForm />} />
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/tools/:category" element={<CategoryTools />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/homework-solver" element={<HomeworkSolver />} />
          <Route path="/ai-homework-solver" element={<HomeworkSolver />} />
          <Route path="/practice-generator" element={<PracticeGenerator />} />
          <Route path="/ai-practice-generator" element={<PracticeGenerator />} />
          <Route path="/quiz-maker" element={<QuizMaker />} />
          <Route path="/ai-quiz-maker" element={<QuizMaker />} />
          <Route path="/reading-assistant" element={<ReadingAssistant />} />
          <Route path="/ai-reading-assistant" element={<ReadingAssistant />} />
          <Route path="/science-lab" element={<ScienceLab />} />
          <Route path="/essay-helper" element={<EssayHelper />} />
          <Route path="/ai-essay-writing" element={<EssayHelper />} />
          <Route path="/flashcard-builder" element={<FlashcardBuilder />} />
          <Route path="/ai-flashcard" element={<FlashcardBuilder />} />
          <Route path="/exam-analyzer" element={<ExamAnalyzer />} />
          <Route path="/ai-exam" element={<ExamAnalyzer />} />
          <Route path="/lesson-maker" element={<LessonMaker />} />
          <Route path="/ai-notes" element={<LessonMaker />} />
          <Route path="/plagiarism-checker" element={<PlagiarismChecker />} />
          <Route path="/grammar-spell-checker" element={<GrammarSpellChecker />} />
          <Route path="/readability-score-analyzer" element={<ReadabilityScoreAnalyzer />} />
          <Route path="/reading-buddy" element={<ReadingBuddy />} />
          <Route path="/story-creator" element={<StoryCreator />} />
          <Route path="/ai-story-creator" element={<StoryCreator />} />
          <Route path="/math-adventure" element={<MathAdventure />} />
          <Route path="/spelling-coach" element={<SpellingCoach />} />
          <Route path="/spelling-checker" element={<SpellingCoach />} />
          <Route path="/science-explainer" element={<ScienceExplainer />} />
          <Route path="/homework-scanner" element={<HomeworkScanner />} />
          <Route path="/emotion-tutor" element={<EmotionTutor />} />
          <Route path="/ai-tutor" element={<EmotionTutor />} />
          <Route path="/drawing-assistant" element={<DrawingAssistant />} />
          <Route path="/flashcards" element={<KidsFlashcards />} />
          <Route path="/ai-flashcards" element={<KidsFlashcards />} />
          <Route path="/safe-chat" element={<SafeChat />} />
          <Route path="/sticker-maker" element={<StickerMaker />} />
          <Route path="/case-converter" element={<CaseConverter />} />
          <Route path="/find-replace" element={<FindReplace />} />
          <Route path="/reverse-text" element={<ReverseText />} />
          <Route path="/text-cleaner" element={<TextCleaner />} />
          <Route path="/remove-duplicates" element={<RemoveDuplicates />} />
          <Route path="/sort-lines" element={<SortLines />} />
          <Route path="/difference-checker" element={<DifferenceChecker />} />
          <Route path="/remove-space" element={<RemoveSpace />} />
          <Route path="/code-comment-remover" element={<CodeCommentRemover />} />
          <Route path="/text-case-inspector" element={<TextCaseInspector />} />
          <Route path="/html-encoder-decoder" element={<HtmlEnCoderDecoder />} />
          <Route path="/text-to-binary" element={<TextToBinary />} />
          <Route path="/color-converter" element={<ColorConverter />} />
          <Route path="/json-formatter" element={<JSONFormatter />} />
          <Route path="/csv-to-json" element={<CSVToJSON />} />
          <Route path="/json-to-csv" element={<JSONToCSV />} />
          <Route path="/url-encoder" element={<URLEncoder />} />
          <Route path="/url-parser" element={<URLParser />} />
          <Route path="/base64" element={<Base64 />} />
          <Route path="/regex-tester" element={<RegexTester />} />
          <Route path="/number-base-converter" element={<NumberBaseConverter />} />
          <Route path="/slug-generator" element={<SlugGenerator />} />
          <Route path="/seo-analyzer" element={<SEOAnalyzer />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/robots-txt" element={<RobotsTxt />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/utm-builder" element={<UTMBuilder />} />
          <Route path="/seo-content" element={<SEOContent />} />
          <Route path="/word-counter" element={<WordCounter />} />
          <Route path="/lorem-ipsum" element={<LoremIpsum />} />
          <Route path="/readability-test" element={<ReadabilityTest />} />
          <Route path="/markdown-editor" element={<MarkdownEditor />} />
          <Route path="/hash-generator" element={<HashGenerator />} />
          <Route path="/password-generator" element={<PasswordGenerator />} />
          <Route path="/secure-text-encryptor" element={<SecureTextEncryptor />} />
          <Route path="/extract-emails" element={<ExtractEmails />} />
          <Route path="/typing-speed-test" element={<TypingSpeedTest />} />
          <Route path="/qr-code-generator" element={<QRCodeGenerator />} />
          <Route path="/bulk-image-resizer" element={<BulkImageResizer />} />
          <Route path="/word-unscrambler-online" element={<WordUnscrambler />} />
          <Route path="/percentage-calculator" element={<PercentageCalculator />} />
          <Route path="/unit-converter" element={<UnitConverter />} />
          <Route path="/random-number-generator" element={<RandomNumberGenerator />} />
          <Route path="/time-duration-calculator" element={<TimeDurationCalculator />} />
          <Route path="/merge-pdf" element={<MergePDF />} />
          <Route path="/compress-pdf" element={<CompressPDF />} />
          <Route path="/split-pdf" element={<SplitPDF />} />
          <Route path="/pdf-to-word" element={<PDFToWord />} />
          <Route path="/pdf-to-jpg" element={<PDFToJPG />} />
          <Route path="/jpg-to-pdf" element={<JPGToPDF />} />
          <Route path="/add-watermark" element={<AddWatermark />} />
          <Route path="/remove-watermark" element={<RemoveWatermark />} />
          <Route path="/image-to-vector" element={<ImageToVector />} />
          <Route path="/image-to-eps" element={<ImageToEPS />} />
          <Route path="/vector-to-image" element={<VectorToImage />} />
          <Route path="/eps-to-image" element={<EpsToImage />} />
          <Route path="/crop-pdf" element={<CropPDF />} />
          <Route path="/compare-pdf" element={<ComparePDF />} />
          <Route path="/ocr-pdf" element={<OCRPDF />} />
          <Route path="/sign-pdf" element={<SignPDF />} />
          <Route path="/rotate-pdf" element={<RotatePDF />} />
          <Route path="/protect-pdf" element={<ProtectPDF />} />
          <Route path="/redact-pdf" element={<RedactPDF />} />
          <Route path="/organize-pdf" element={<OrganizePDF />} />
          <Route path="/edit-pdf" element={<EditPDF />} />
          <Route path="/add-page-numbers" element={<AddPageNumbers />} />
          <Route path="/repair-pdf" element={<RepairPDF />} />
          <Route path="/unlock-pdf" element={<UnlockPDF />} />
          <Route path="/word-to-pdf" element={<WordToPDF />} />
          <Route path="/google-calender" element={<GoogleCalender />} />
          <Route path="/google-forms" element={<GoogleForms />} />
          <Route path="/contract-analyzer" element={<ContractAnalyzer />} />
          <Route path="*" element={<CatchAllRoute />} />
        </Routes>
        )}
      </Suspense>
      {!isReferralModuleRoute && <Footer />}
    </>
  );
}

function App() {
  return (
    <SiteNavigationProvider>
      <SiteSeoProvider>
        <Router>
          <AppContent />
        </Router>
      </SiteSeoProvider>
    </SiteNavigationProvider>
  );
}

export default App;

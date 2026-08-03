import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const SafeChat = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const chatMessagesRef = useRef(null);

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages]);

  // Set meta tags
  useEffect(() => {
    document.title = "Kids' Safe Chat Mode – Secure and Child-Friendly AI Chat Experience";
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = "Kids' Safe Chat Mode is a secure AI chat for kids provided with strict content filtering and age-appropriate responses. A protected environment for children to ask questions and learn.";
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, []);

  const handleSend = async () => {
    const message = inputValue.trim();
    if (!message || isLoading) return;

    const userMessage = { text: message, isUser: true, id: Date.now() };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setIsFirstMessage(false);

    try {
      const res = await fetch(apiUrl('//ai/kids-chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { text: data.response || 'No response received.', isUser: false, id: Date.now() }]);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setMessages(prev => [...prev, { text: `Error: ${errorData.details || errorData.error || 'Failed to get response'}`, isUser: false, id: Date.now() }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { text: 'Error: Could not connect to AI service.', isUser: false, id: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">💬</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 text-white">
          Kids' Safe Chat Mode
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg mb-6">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">Chat with your Safe AI Assistant</h2>
          <div
            ref={chatMessagesRef}
            className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 min-h-[400px] max-h-[500px] overflow-y-auto mb-4 flex flex-col gap-4"
          >
            {isFirstMessage ? (
              <div className="text-center text-[var(--muted)] py-12 px-4 h-full flex flex-col items-center justify-center">
                <div className="text-4xl mb-4">👋</div>
                <h3 className="mb-2 text-[var(--fg)] text-lg sm:text-xl font-semibold">
                  Hello! I'm your safe AI friend!
                </h3>
                <p className="text-sm sm:text-base max-w-md mx-auto">
                  I'm here to help you learn, tell stories, and answer your questions in a safe way. What would you like to talk about today?
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`px-4 py-3 rounded-2xl max-w-[85%] leading-relaxed animate-[fadeIn_0.3s_ease] ${msg.isUser
                    ? 'bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white self-end rounded-br-sm shadow-sm'
                    : 'bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] text-gray-800 self-start rounded-bl-sm shadow-sm whitespace-pre-wrap'
                    }`}
                >
                  {msg.text}
                </div>
              ))
            )}
            {isLoading && (
              <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] text-gray-800 self-start rounded-bl-sm px-4 py-3 rounded-2xl shadow-sm animate-pulse">
                Thinking safe thoughts...
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              rows="1"
              className="flex-1 px-4 py-4 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-none min-h-[56px] focus:outline-none focus:border-[#f5576c] transition-colors"
            />
            <button
              onClick={handleSend}
              disabled={isLoading}
              className="px-8 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--border)] mb-12">
          <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
            Note: All responses are filtered for safety. We prioritize a child-friendly environment.
          </p>
        </div>

        <div className='mt-8'>
          <RelatedTools currentToolHref="/safe-chat" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-10">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Kids' Safe Chat Mode – Secure and Child-Friendly AI Chat Experience
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Online communication is growing rapidly, and children are interacting with digital tools more than ever. Kids' Safe Chat Mode is a specially designed AI chat for kids that provides a safe, moderated, and child-friendly chat experience.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This tool ensures that conversations remain age-appropriate, educational, and secure while encouraging curiosity and learning.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you are looking for a safe AI chat or a protected kids online chat platform, this tool offers a secure digital space designed specifically for children.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is Kids' Safe Chat Mode?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Kids' Safe Chat Mode is a secure AI chat for kids created to provide a protected kids online chat environment. It filters inappropriate content and ensures that responses are:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Age-appropriate</li>
              <li>Educational</li>
              <li>Safe and moderated</li>
              <li>Simple and easy to understand</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Unlike regular chat systems, this safe AI chat mode focuses entirely on child safety and positive learning interactions.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How Does Kids' Safe Chat Mode Work?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using this safe AI chat tool is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Activate Kids' Safe Chat Mode.</li>
              <li>Start typing questions or topics.</li>
              <li>Receive safe and simplified responses instantly.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              The system automatically applies safety filters and child-friendly language to ensure a secure kids online chat experience.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Kids' Safe Chat Mode
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">1. Strict Content Filtering</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  The system blocks inappropriate language, unsafe topics, and harmful discussions to maintain a protected AI chat for kids environment.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">2. Child-Friendly Responses</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  All answers are written in simple language suitable for children, making it a reliable safe AI chat solution.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">3. Educational Focus</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  The chat encourages learning by providing informative and helpful responses within a secure kids online chat space.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">4. Safe Digital Environment</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Designed to reduce exposure to unsafe online content and create a trusted AI chat for kids platform.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">5. Encourages Curiosity</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Children can ask questions freely in a supportive and moderated safe AI chat environment.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why is a Safe Chat Mode Important for Kids?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Children are naturally curious and often explore online platforms without understanding potential risks. A protected kids online chat environment helps:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Protect children from inappropriate content</li>
              <li>Provide reliable and safe answers</li>
              <li>Support digital learning</li>
              <li>Reduce parental concerns</li>
              <li>Build responsible online habits</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed italic">
              A structured AI chat for kids ensures that learning and communication remain safe and positive.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Benefits of Kids' Safe Chat Mode
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3 pb-2 px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] rounded-t-lg">For Children</h3>
                <ul className="space-y-2 text-[var(--fg)] text-base sm:text-sm lg:text-base leading-relaxed px-4">
                  <li>• Safe place to ask questions</li>
                  <li>• Easy-to-understand explanations</li>
                  <li>• Encourages independent learning</li>
                  <li>• Builds digital confidence</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3 pb-2 px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] rounded-t-lg">For Parents</h3>
                <ul className="space-y-2 text-[var(--fg)] text-base sm:text-sm lg:text-base leading-relaxed px-4">
                  <li>• Peace of mind</li>
                  <li>• Reduced online safety concerns</li>
                  <li>• Trusted and secure tool for kids</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3 pb-2 px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] rounded-t-lg">For Teachers</h3>
                <ul className="space-y-2 text-[var(--fg)] text-base sm:text-sm lg:text-base leading-relaxed px-4">
                  <li>• Classroom-safe AI chat support</li>
                  <li>• Encourages interactive learning</li>
                  <li>• Controlled digital environment</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Kids' Safe Chat Mode vs Regular Chat Systems
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Regular Chat Systems</th>
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Kids' Safe Chat Mode</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">General audience</td>
                    <td className="py-3 px-4">Designed specifically as an AI chat for kids</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Limited safety filtering</td>
                    <td className="py-3 px-4">Strict content moderation</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Complex responses</td>
                    <td className="py-3 px-4">Simple explanations</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Mixed content</td>
                    <td className="py-3 px-4">Child-appropriate content only</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Standard chat features</td>
                    <td className="py-3 px-4">Protected kids online chat environment</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-6 italic">
              This makes Kids' Safe Chat Mode a reliable and secure AI chat solution for children.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Use Kids' Safe Chat Mode?
            </h2>
            <ul className="list-disc list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Elementary school students</li>
              <li>Middle school students</li>
              <li>Parents supervising online learning</li>
              <li>Teachers using digital tools in class</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is designed to provide a secure AI chat for kids and a fully moderated kids online chat experience for young learners.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is Kids' Safe Chat Mode secure?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, it uses strict filtering and child-friendly guidelines to ensure a protected safe AI chat environment.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can children use it for homework help?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, this AI chat for kids can assist with homework questions in a safe and simple way.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is it suitable for all age groups?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">It is specially designed for children and young students who need a secure kids online chat platform.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Does it allow unsafe conversations?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">No, the system filters and blocks inappropriate content to maintain a safe AI-powered chat experience.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed text-center font-medium">
              Kids' Safe Chat Mode provides a secure, moderated, and child-friendly AI chat for kids designed to protect children while encouraging learning. By combining strict content filtering with educational responses, it creates a trusted safe AI chat and reliable kids online chat environment for young users.
            </p>
          </section>
        </div>
      </div>

      <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
        <p>
          <Link to="/" className="text-[var(--accent)] no-underline hover:underline">
            Back to ToolKit Pro
          </Link>
        </p>
      </footer>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default SafeChat;

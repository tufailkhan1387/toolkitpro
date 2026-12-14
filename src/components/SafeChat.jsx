import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: "What is Kids' Safe Chat Mode?", a: "Kids' Safe Chat Mode is a child-friendly AI chat experience designed to provide simple, appropriate, and engaging conversations for younger users." },
  { q: 'How does AI chat for kids work?', a: 'AI chat for kids allows children to interact with an AI assistant by asking questions, exploring educational topics, and having friendly conversations.' },
  { q: "Is Kids' Safe Chat Mode safe for children?", a: "It is designed to provide a more age-appropriate chat experience. However, parents and caregivers should still supervise children's use of online AI tools." },
  { q: 'Can children use this tool for learning?', a: 'Yes. Children can use it to explore school subjects, ask questions, understand concepts, and discover new ideas through interactive conversations.' },
  { q: 'What makes this different from regular kids online chat?', a: "Kids' Safe Chat Mode is designed specifically around child-friendly AI interactions, with an emphasis on appropriate conversations, learning, and responsible use." }
];

const SafeChat = () => {
  const faqs = useToolFaqs('/safe-chat', DEFAULT_FAQS);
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
    document.title = "Kids' Safe Chat Mode | Safe AI Chat for Kids";
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = "Explore Kids' Safe Chat Mode for friendly, age-appropriate AI conversations. Give children a safer AI chat experience for learning, questions, and creativity.";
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Create a Safer and More Comfortable Chat Experience for Children
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Create a safer and more comfortable chat experience for children with Kids' Safe Chat Mode. This child-friendly tool provides AI chat for kids with simple, age-appropriate conversations focused on learning, creativity, and everyday questions.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Safe and Friendly Chat for Kids
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Kids' Safe Chat Mode offers a more suitable way for children to interact with AI. Instead of unrestricted conversations, it is designed to keep chats friendly, simple, and focused on appropriate topics.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether children are asking questions, exploring new ideas, or learning about school subjects, this safe AI chat can provide an engaging environment for younger users. It can also serve as a kids online chat experience built around learning and responsible AI use.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Kids' Safe Chat Mode
            </h2>
            <div className="space-y-6">
              {[
                { title: 'Child-Friendly Conversations', desc: 'Make AI interactions easier for children with friendly and age-appropriate responses.' },
                { title: 'Safe AI Chat Experience', desc: 'Keep conversations focused on suitable topics while helping children explore ideas and ask questions.' },
                { title: 'Learning-Friendly Chat', desc: 'Children can use AI chat for kids to explore educational subjects and learn through interactive conversations.' },
                { title: 'Simple and Easy to Use', desc: 'A straightforward interface makes it easy for young users to start conversations and explore topics.' },
                { title: 'Creative Exploration', desc: 'Encourage children to discover ideas, ask questions, and use AI as a tool for creativity and learning.' }
              ].map((item) => (
                <div key={item.title}>
                  <h3 className="text-xl font-bold text-[var(--fg)] mb-2">{item.title}</h3>
                  <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use Kids' Safe Chat Mode?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              AI can support children's learning and curiosity when the experience is designed appropriately for younger users. Kids' Safe Chat Mode provides a more controlled environment where children can explore topics through friendly conversations.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Parents, teachers, and caregivers can introduce safe AI chat as part of responsible technology use while encouraging children to learn, ask questions, and think creatively.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              A Better Chat Experience for Young Learners
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Give children a more suitable way to explore AI with Kids' Safe Chat Mode. From educational questions to creative conversations, this AI chat for kids makes interacting with AI more approachable and engaging.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Start a Safer AI Conversation
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Explore a child-friendly chat experience designed around simple, useful, and age-appropriate conversations. Kids can learn, ask questions, and discover new ideas in a more suitable AI environment.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {faqs.map((faq) => (
                <div key={faq.q}>
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-2">{faq.q}</h3>
                  <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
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

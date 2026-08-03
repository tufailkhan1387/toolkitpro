import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../lib/api';

const AIAssistant = () => {
  const [currentMode, setCurrentMode] = useState('general');
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const chatMessagesRef = useRef(null);
  const chatInputRef = useRef(null);

  const systemPrompts = {
    general: "You are a helpful AI assistant. Provide clear, accurate, and helpful responses.",
    coding: "You are an expert programming assistant. Help with code, debugging, explanations, and best practices.",
    writing: "You are a professional writing assistant. Help with grammar, style, structure, and content creation.",
    translation: "You are a translation expert. Translate text accurately while preserving meaning and context.",
    analysis: "You are an analytical assistant. Analyze text, data, and provide insights and summaries.",
    creative: "You are a creative writing assistant. Help with stories, poems, creative content, and imaginative writing."
  };

  const modeButtons = [
    { mode: 'general', label: '💬 General' },
    { mode: 'coding', label: '💻 Coding' },
    { mode: 'writing', label: '✍️ Writing' },
    { mode: 'translation', label: '🌍 Translation' },
    { mode: 'analysis', label: '📊 Analysis' },
    { mode: 'creative', label: '🎨 Creative' }
  ];

  const suggestions = [
    'Write a poem about coding',
    'Explain quantum computing simply',
    'Help me debug my code',
    'Translate Hello to Spanish'
  ];

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages]);

  // Set meta tags
  useEffect(() => {
    document.title = 'Free AI Chat Assistant | Smart AI Chatbot & AI Assistant Chat Online';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description =
      'Chat with our free AI chat Assistant for writing, coding, research, homework, business, and instant answers. Start your AI assistant chat online anytime.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }

    // Add robots meta tag
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (metaRobots) {
      metaRobots.setAttribute('content', 'index, follow');
    } else {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      metaRobots.content = 'index, follow';
      document.getElementsByTagName('head')[0].appendChild(metaRobots);
    }

    // Add canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    const canonicalUrl = window.location.origin + window.location.pathname;
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonicalUrl;
      document.getElementsByTagName('head')[0].appendChild(canonicalLink);
    }
  }, []);

  const useSuggestion = (text) => {
    setInputValue(text);
    if (chatInputRef.current) {
      chatInputRef.current.focus();
    }
  };

  const addMessage = (text, isUser = false, id = null) => {
    if (isFirstMessage) {
      setMessages([]);
      setIsFirstMessage(false);
    }
    setMessages(prev => [...prev, { text, isUser, id: id || Date.now() }]);
  };

  const sendMessage = async () => {
    const message = inputValue.trim();
    if (!message || isLoading) return;

    addMessage(message, true);
    setInputValue('');
    if (chatInputRef.current) {
      chatInputRef.current.style.height = 'auto';
    }

    const aiMessageId = Date.now();
    addMessage('Thinking...', false, aiMessageId);
    setIsLoading(true);

    try {
      const res = await fetch(apiUrl('/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message,
          systemPrompt: systemPrompts[currentMode] || systemPrompts.general
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => prev.map(msg =>
          msg.id === aiMessageId
            ? { ...msg, text: data.response || "No response received." }
            : msg
        ));
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setMessages(prev => prev.map(msg =>
          msg.id === aiMessageId
            ? { ...msg, text: `Error: ${errorData.details || errorData.error || 'Failed to get AI response'}` }
            : msg
        ));
      }
    } catch (e) {
      setMessages(prev => prev.map(msg =>
        msg.id === aiMessageId
          ? { ...msg, text: 'Error: Could not connect to AI service. Make sure the backend server is running.' }
          : msg
      ));
    }

    setIsLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    if (chatInputRef.current) {
      chatInputRef.current.style.height = 'auto';
      chatInputRef.current.style.height = Math.min(chatInputRef.current.scrollHeight, 150) + 'px';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">✨</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Chat Assistant
        </h1>
        <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto">
          Free AI Chatbot for Instant Answers
        </p>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Chat Messages */}
        <div
          ref={chatMessagesRef}
          className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 min-h-[400px] max-h-[500px] overflow-y-auto mb-4 sm:mb-6 flex flex-col gap-4 shadow-lg"
        >
          {isFirstMessage ? (
            <div className="text-center text-[var(--muted)] py-8 sm:py-12 px-4">
              <h3 className="mb-4 text-[var(--fg)] text-lg sm:text-xl font-semibold">
                👋 Hello! How can I help you today?
              </h3>
              <p className="mb-4 text-sm sm:text-base">
                I can help with coding, writing, translations, analysis, and much more.
              </p>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => useSuggestion(suggestion)}
                    className="px-3 sm:px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-full text-xs sm:text-sm cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`px-4 sm:px-5 py-3 sm:py-4 rounded-xl max-w-[85%] leading-relaxed animate-[fadeIn_0.3s_ease] ${msg.isUser
                  ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white self-end rounded-br-sm'
                  : 'bg-[var(--accent-soft)] text-[var(--fg)] self-start rounded-bl-sm whitespace-pre-wrap'
                  } ${msg.text === 'Thinking...' ? 'typing-indicator' : ''}`}
              >
                {msg.text}
              </div>
            ))
          )}
        </div>

        {/* Chat Input Area */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 shadow-lg mb-6">
          {/* Mode Selector */}
          <div className="flex flex-wrap gap-2 mb-4">
            {modeButtons.map((btn) => (
              <button
                key={btn.mode}
                onClick={() => setCurrentMode(btn.mode)}
                className={`px-3 sm:px-4 py-2 border border-[var(--border)] rounded-full text-xs sm:text-sm transition-all ${currentMode === btn.mode
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-transparent text-[var(--fg)] hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)]'
                  }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Input Row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <textarea
              ref={chatInputRef}
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type your message here..."
              rows="1"
              className="flex-1 px-4 sm:px-5 py-3 sm:py-4 border border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-none min-h-[50px] max-h-[150px] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
            />
            <button
              onClick={sendMessage}
              disabled={isLoading}
              className="px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white border-none rounded-xl text-sm sm:text-base font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
            >
              <span>Send</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 sm:w-5 sm:h-5">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </div>

        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Chat Assistant – Free AI Chatbot for Instant Answers
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Experience the power of our AI chat Assistant, a smart and reliable AI-powered chatbot designed to help you work faster, learn better, and create with confidence. Whether you need writing assistance, coding support, homework help, business ideas, or quick answers to everyday questions, our ai assistant chat delivers natural, human-like responses in seconds. Start using our ai chat assistant free tool directly from your browser without downloads or complicated setup.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an AI Chat Assistant?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI chat Assistant is an intelligent virtual assistant that uses advanced artificial intelligence to understand your questions and provide accurate, conversational responses. Unlike traditional chatbots that rely on predefined replies, our ai chat ai chatbot assistant understands context, follows conversations, and generates meaningful answers based on your requests.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Whether you&apos;re writing an article, solving programming problems, researching a topic, translating text, or brainstorming new ideas, an ai chat bot assistant helps you complete tasks more efficiently. It can answer simple questions, explain complex concepts, generate professional content, improve grammar, summarize long documents, and even assist with creative projects.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Our AI chat Assistant is built for everyone:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Students can use it to understand difficult subjects.</li>
              <li>Professionals can speed up daily work.</li>
              <li>Marketers can generate content ideas.</li>
              <li>Developers can debug code.</li>
              <li>Businesses can improve productivity.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of switching between multiple applications, you can rely on one ai chat chatbot &amp; assistant for a wide variety of tasks. With continuous AI improvements, our chatbot delivers faster responses, better accuracy, and a more natural conversation experience, making it one of the easiest ways to interact with artificial intelligence online.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Choose Our AI Chat Assistant?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Our AI chat Assistant is designed to provide a simple, fast, and reliable experience for users who need intelligent assistance anytime. Whether you&apos;re looking for a quick answer or solving a complex problem, the assistant responds with clear and context-aware information.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Unlike many AI tools that require subscriptions or software installation, our ai chat assistant free platform works directly in your browser. Simply type your question, start an ai assistant chat, and receive instant AI-generated responses.
            </p>
            <h3 className="text-xl font-bold text-[var(--fg)] mb-3">Who is this tool for?</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Students looking for homework help</li>
              <li>Writers creating articles and blogs</li>
              <li>Developers solving coding problems</li>
              <li>Businesses improving workflows</li>
              <li>Digital marketers generating content</li>
              <li>Researchers collecting information</li>
              <li>Teachers preparing educational material</li>
              <li>Freelancers increasing productivity</li>
              <li>Customer support teams creating responses</li>
              <li>Everyday users seeking instant answers</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you&apos;re asking simple questions or handling professional tasks, our ai chat chatbot &amp; assistant helps you save time while improving the quality of your work.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features of Our AI Chat Assistant
            </h2>
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">💬 Natural AI Conversations</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Have human-like conversations with an intelligent chatbot that understands context and delivers relevant responses instead of generic replies.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">⚡ Instant Answers</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Get accurate information within seconds without searching through multiple websites or lengthy documents.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">✍️ AI Writing Assistant</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Create blog posts, emails, social media captions, product descriptions, marketing copy, reports, and professional documents effortlessly.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">💻 Coding Support</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Receive programming assistance for HTML, CSS, JavaScript, Python, PHP, Java, C++, SQL, React, Node.js, and many other programming languages.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">📚 Homework &amp; Study Help</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Students can ask questions, solve assignments, summarize chapters, understand difficult topics, and prepare for exams using our intelligent ai chat bot assistant.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">🔧 Grammar &amp; Text Improvement</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Improve grammar, rewrite paragraphs, simplify text, fix spelling mistakes, and enhance readability instantly.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">📄 Content Summarization</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Convert long articles, reports, research papers, and documents into short, easy-to-understand summaries.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">🌐 Translation Support</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Translate text between multiple languages while maintaining context and natural sentence structure.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">💡 Brainstorm Creative Ideas</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Generate fresh ideas for businesses, marketing campaigns, YouTube videos, social media content, presentations, essays, and more.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">🖥️ Browser-Based Access</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Use our ai chat assistant free tool directly from any modern browser without downloading software or installing applications.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How Our AI Chat Assistant Works
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using our AI chat Assistant is simple and requires only a few steps.
            </p>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>
                <strong>Enter Your Question</strong> — Type your question, prompt, or request into the chat box. You can ask anything from simple questions to detailed professional tasks.
              </li>
              <li>
                <strong>AI Understands Your Request</strong> — Our advanced AI processes your input, understands the context, and identifies the best possible response.
              </li>
              <li>
                <strong>Receive Intelligent Responses</strong> — Within seconds, you&apos;ll receive helpful, natural, and relevant answers that are easy to understand and ready to use.
              </li>
              <li>
                <strong>Continue the Conversation</strong> — Unlike traditional chatbots, our ai assistant chat remembers the conversation context, allowing you to ask follow-up questions naturally without starting over.
              </li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Supported Tasks
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Our ai chat chatbot &amp; assistant can help with:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Content Writing (Articles, Blogs, Emails, Copywriting)</li>
              <li>Coding Assistance &amp; Debugging</li>
              <li>Homework Help &amp; Research Support</li>
              <li>Text Summarization &amp; Grammar Correction</li>
              <li>Translation &amp; Language Support</li>
              <li>Marketing Content &amp; Business Ideas</li>
              <li>Resume Writing &amp; Interview Preparation</li>
              <li>Social Media Content &amp; Product Descriptions</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using Our AI Chat Assistant
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Our AI chat Assistant is designed to make everyday tasks easier, faster, and more productive. Whether you&apos;re working on personal projects, academic assignments, or business tasks, our intelligent assistant helps you save time while delivering accurate and meaningful responses.
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Save Time on Daily Tasks:</strong> Instead of searching through multiple websites, ask our ai chat bot assistant a question and receive a clear answer within seconds.</li>
              <li><strong>Increase Productivity:</strong> Professionals, students, and businesses can automate repetitive tasks. With an ai assistant chat, you can complete more work in less time.</li>
              <li><strong>Improve Content Quality:</strong> Whether you&apos;re writing blogs or business documents, our AI helps improve grammar, structure, readability, and overall quality.</li>
              <li><strong>Learn Faster:</strong> Students can use our ai chat ai chatbot assistant to understand complex topics and prepare for exams with personalized explanations.</li>
              <li><strong>Solve Coding Problems:</strong> Developers can generate code, debug errors, and learn new technologies with the help of our intelligent coding companion.</li>
              <li><strong>Boost Creativity:</strong> Need inspiration? Generate business ideas, creative prompts, social media captions, and product names instantly.</li>
              <li><strong>Access AI Anywhere:</strong> Our ai chat assistant free platform works on any device directly from your browser, with no software downloads required.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Use Cases for Our AI Chat Assistant
            </h2>
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">🎓 Students</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Simplify learning by asking questions, understanding difficult concepts, creating summaries, and improving writing assignments.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">🍎 Teachers &amp; Educators</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Generate lesson plans, quizzes, classroom activities, learning materials, worksheets, and educational content more efficiently.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">✍️ Writers &amp; Bloggers</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Create engaging blog posts, articles, website content, stories, product descriptions, and professional documents with writing assistance.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">💻 Developers</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Write cleaner code, debug applications, learn programming languages, understand APIs, and solve technical challenges using our ai assistant chat.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">📢 Digital Marketers</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Generate SEO-friendly content, advertising copy, email campaigns, keyword ideas, social media posts, and marketing strategies in minutes.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">🏢 Businesses</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Improve productivity by creating reports, drafting emails, brainstorming ideas, planning projects, and streamlining communication.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">📞 Customer Support Teams</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Generate quick responses to customer inquiries, improve communication, and create helpful support documentation.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">💼 Freelancers</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Increase efficiency by writing proposals, managing client communication, generating ideas, and organizing projects.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Our AI Chat Assistant Stands Out
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Fast AI Responses:</strong> Receive intelligent responses within seconds for both simple and advanced questions.</li>
              <li><strong>Human-Like Conversations:</strong> Enjoy natural conversations that understand context instead of relying on basic scripted replies.</li>
              <li><strong>Multiple Use Cases:</strong> From writing and coding to education, research, and business support, our assistant adapts to your needs.</li>
              <li><strong>Free and Accessible:</strong> Our ai chat assistant free platform works directly in your browser with no downloads or installation.</li>
              <li><strong>Continuous Learning:</strong> Built with advanced AI technology, our assistant continues to deliver smarter, more relevant responses over time.</li>
              <li><strong>Privacy Focused:</strong> Your conversations are handled according to the platform&apos;s privacy practices. We encourage users not to share confidential or sensitive information while chatting.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">What is an AI Chat Assistant?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  An AI chat Assistant is an intelligent chatbot that understands natural language and helps users with writing, coding, research, learning, business tasks, and everyday questions.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is this AI Chat Assistant free?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. You can use our ai chat assistant free tool online without downloading software.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">What can I ask the AI Chat Assistant?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  You can ask questions about writing, programming, homework, research, business ideas, grammar, translation, summaries, productivity, and much more.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Do I need to create an account?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  No. You can use our ai chat assistant chat now option directly from your browser without any sign-up barriers.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can students use this AI chatbot?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Absolutely. Students can use our ai chat bot assistant for homework assistance, note summaries, research, exam preparation, and learning support.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can developers use this AI assistant?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. Developers can generate code, debug errors, understand programming concepts, and receive technical explanations.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is my information secure?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  We recommend avoiding the sharing of sensitive personal or confidential information while using any AI tool.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Does the AI support content writing?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. Our AI helps create blogs, articles, emails, product descriptions, reports, and marketing content.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can businesses use this AI assistant?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. Businesses can use our ai chat chatbot &amp; assistant for communication, documentation, brainstorming, and workflow improvement.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Does the AI support multiple languages?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. The assistant can help translate and understand content in multiple languages.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can I use the AI on mobile devices?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. The browser-based tool works perfectly on desktops, tablets, and smartphones.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Why should I choose this AI Chat Assistant?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Our ai chat ai chatbot assistant combines speed, accuracy, ease of use, and intelligent responses to help you complete tasks more efficiently.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Start Chatting with AI Today
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you&apos;re writing content, solving coding problems, researching information, learning new topics, or generating creative ideas, our AI chat Assistant is ready to help. Use our ai chat assistant chat now option today and experience faster, smarter, and more productive conversations powered by artificial intelligence.
            </p>
          </section>
        </div>
      </div>

      {/* Footer */}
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
        .typing-indicator::after {
          content: '...';
          animation: typing 1s infinite;
        }
        @keyframes typing {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default AIAssistant;


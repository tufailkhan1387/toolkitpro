import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const HomeworkScanner = () => {
  const [file, setFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Set meta tags
  useEffect(() => {
    document.title = 'Homework Scanner for Kids – Scan Questions & Get Instant Answers';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Homework Scanner for Kids is a smart online tool that allows students to scan homework questions and receive instant, easy to understand answers with step by step explanations.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImagePreview(ev.target.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const removeImage = () => {
    setFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleScan = async () => {
    if (!file) {
      setError('Please upload an image of your homework.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch(apiUrl('//ai/kids-homework'), {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to scan homework.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📸</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Homework Scanner for Kids
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Main Tool Card */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Scan Question & Get Instant Answers</h2>

          <div className="mb-6">
            <label htmlFor="file" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Upload a clear photo of your question:
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-3 border-dashed border-[var(--border)] rounded-2xl p-8 text-center cursor-pointer hover:border-[#f5576c] transition-all bg-[var(--bg)] group"
            >
              <input
                ref={fileInputRef}
                type="file"
                id="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="text-4xl mb-3 transition-transform group-hover:scale-110">🖼️</div>
              <p className="text-[var(--fg)] font-medium">Click to upload or drag and drop</p>
              <p className="text-[var(--muted)] text-sm mt-1">Supports JPG, PNG (Max 5MB)</p>
            </div>

            {imagePreview && (
              <div className="mt-4 relative group animate-in fade-in zoom-in duration-300">
                <img
                  src={imagePreview}
                  alt="Homework preview"
                  className="max-w-full max-h-[400px] mx-auto rounded-xl border-2 border-[var(--border)] shadow-md"
                />
                <button
                  onClick={(e) => { e.stopPropagation(); removeImage(); }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleScan}
            disabled={isLoading || !file}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base sm:text-lg font-bold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Reading Question...' : '📸 Scan & Solve Now'}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base font-medium text-center">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-8 space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              {result.hints && (
                <div>
                  <h3 className="text-lg font-bold mb-3 text-[#f5576c] flex items-center">
                    <span className="mr-2 text-2xl">💡</span> Smart Homework Hints:
                  </h3>
                  <div className="bg-gradient-to-r from-[#fff9db] to-[#fff3bf] dark:from-[#3e2b00] dark:to-[#5e4200] border border-[#ffe066] rounded-xl p-5 sm:p-7 shadow-sm">
                    <p className="text-[var(--fg)] text-base sm:text-lg whitespace-pre-wrap leading-relaxed">
                      {result.hints}
                    </p>
                  </div>
                </div>
              )}

              {result.steps && (
                <div>
                  <h3 className="text-lg font-bold mb-3 text-[#f5576c] flex items-center">
                    <span className="mr-2 text-2xl">📝</span> Step-by-Step Guidance:
                  </h3>
                  <div className="bg-gradient-to-r from-[#fff9db] to-[#fff3bf] dark:from-[#3e2b00] dark:to-[#5e4200] border border-[#ffe066] rounded-xl p-5 sm:p-7 shadow-sm">
                    <p className="text-[var(--fg)] text-base sm:text-lg whitespace-pre-wrap leading-relaxed">
                      {result.steps}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center leading-relaxed italic">
              AI responses are educational aids. We encourage students to use these insights for understanding and verify final results independently.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <RelatedTools currentToolHref="/homework-scanner" />
        </div>

        {/* Informational Content Sections */}
        <div className="mt-12 space-y-10">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Homework Scanner for Kids – Scan Questions & Get Instant Answers
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Homework can sometimes feel confusing and stressful for children. Our homework scanner for kids is a smart online tool that allows students to scan homework questions and receive instant, easy to understand answers with step by step explanations.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Whether your child is solving math problems, answering science questions, or completing English assignments, this powerful AI homework scanner makes learning simple, structured, and stress free.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you are searching for a reliable homework photo solver that not only gives answers but also provides proper homework guidance and helpful homework hints, this tool is designed specifically for young learners.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a Homework Scanner for Kids?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A homework scanner for kids is an intelligent homework help tool created especially for school students. It allows children to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Scan homework questions using an image</li>
              <li>Upload assignment photos using a homework photo solver</li>
              <li>Type questions manually</li>
              <li>Get instant solutions with clear explanations</li>
              <li>Receive smart homework hints for better understanding</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed italic">
              Unlike traditional answer tools, this AI homework scanner focuses on concept clarity and learning, not just quick answers.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How Does the Homework Scanner Work?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using the homework scanner is simple and quick:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Upload or scan a picture of the homework question.</li>
              <li>The system reads and analyzes the problem instantly.</li>
              <li>Get an immediate solution with clear step by step homework guidance.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool explains answers in kid friendly language, helping children learn independently and confidently.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of the Homework Scanner for Kids
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Instant Homework Answers</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Scan any question and get immediate results within seconds. No long searches or switching between multiple websites.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Step by Step Solutions</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  The tool provides detailed explanations so kids understand how the final answer was calculated. This is especially helpful for math and word problems.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Advanced Homework Photo Solver</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Simply upload a clear picture of the question and let the AI homework scanner detect and solve it accurately.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Smart Homework Hints</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Instead of giving only final answers, the system also provides helpful homework hints that guide students toward understanding the solution process.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Multi Subject Support</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">
                  The homework scanner supports multiple subjects, including:
                </p>
                <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  <li>Math homework scanner</li>
                  <li>Science homework help</li>
                  <li>English grammar questions</li>
                  <li>Word problems</li>
                  <li>General knowledge assignments</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Easy to Understand Explanations</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  All answers are written in simple language suitable for elementary and middle school students.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Encourages Independent Learning</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  With proper homework guidance, children can solve problems on their own instead of depending completely on parents or tutors.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use an Online Homework Scanner?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Many children struggle with homework because:
            </p>
            <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Questions are difficult to understand</li>
              <li>Concepts are unclear</li>
              <li>Parents may not always be available</li>
              <li>Searching online takes too much time</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A smart AI homework scanner helps by:
            </p>
            <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Reducing homework stress</li>
              <li>Improving concept clarity</li>
              <li>Saving time</li>
              <li>Increasing academic confidence</li>
              <li>Supporting daily learning routines</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed italic">
              It works like a digital homework assistant available anytime.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using a Homework Scanner for Kids
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Benefits for Students</h3>
                <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  <li>Faster homework completion</li>
                  <li>Better understanding of lessons</li>
                  <li>Improved academic performance</li>
                  <li>More confidence in school</li>
                  <li>Access to helpful homework hints anytime</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Benefits for Parents</h3>
                <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  <li>Less homework pressure at home</li>
                  <li>Quick and reliable homework help</li>
                  <li>No need to search multiple websites</li>
                  <li>Structured homework guidance for children</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Homework Scanner vs Traditional Homework Help
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Traditional Homework Help</th>
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Homework Scanner for Kids</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Time consuming research</td>
                    <td className="py-3 px-4">Instant answers</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">May not explain clearly</td>
                    <td className="py-3 px-4">Step by step solutions</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Requires constant supervision</td>
                    <td className="py-3 px-4">Encourages self learning</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Limited availability</td>
                    <td className="py-3 px-4">Available anytime</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Basic answers only</td>
                    <td className="py-3 px-4">AI powered explanations with homework hints</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-6">
              This makes the homework scanner one of the most efficient and convenient homework help tools for children.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Use This Homework Scanner?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              The AI homework scanner is ideal for:
            </p>
            <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Elementary school students</li>
              <li>Middle school students</li>
              <li>Parents helping children</li>
              <li>Students needing quick homework answers</li>
              <li>Children preparing for tests</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is designed to make homework easier, smarter, and more engaging.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is the homework scanner safe for kids?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, it is designed specifically for children and provides simplified, age appropriate explanations.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Does it only give answers?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">No, it provides step by step homework guidance and homework hints to help children understand the concept.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can it solve math word problems?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, the homework photo solver can scan and explain math problems, including word based questions.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is it useful for daily homework?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, it helps with daily assignments and improves learning efficiency.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              The homework scanner for kids is a powerful, AI powered learning assistant that simplifies homework and improves understanding. By scanning questions and delivering instant, step by step solutions with helpful homework hints, it reduces stress and builds academic confidence.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you are looking for a fast, reliable, and kid friendly homework photo solver with smart homework guidance, this AI homework scanner makes homework easier, smarter, and more effective.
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
    </div>
  );
};

export default HomeworkScanner;


import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const ContractAnalyzer = () => {
    const [step, setStep] = useState(1); // 1: Upload, 2: Information, 3: Processing, 4: Results
    const [file, setFile] = useState(null);
    const [userName, setUserName] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const [error, setError] = useState(null);
    const [progress, setProgress] = useState(0);

    const fileInputRef = useRef(null);
    const dropZoneRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        document.title = 'AI Contract Review Tool: Check Agreements in Minutes';
        const metaDescription = document.querySelector('meta[name="description"]');
        const description = 'Use an AI contract review tool to scan, flag risks, and understand terms fast. Save time and avoid mistakes before you sign.';
        if (metaDescription) {
            metaDescription.setAttribute('content', description);
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = description;
            document.getElementsByTagName('head')[0].appendChild(meta);
        }
    }, []);

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            const type = selectedFile.type;
            const name = selectedFile.name.toLowerCase();
            if (type === 'application/pdf' || name.endsWith('.pdf') || name.endsWith('.docx') || type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                setFile(selectedFile);
                setStep(2);
            } else {
                alert('Please upload a PDF or DOCX file.');
            }
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const selectedFile = e.dataTransfer.files[0];
        if (selectedFile) {
            const type = selectedFile.type;
            const name = selectedFile.name.toLowerCase();
            if (type === 'application/pdf' || name.endsWith('.pdf') || name.endsWith('.docx')) {
                setFile(selectedFile);
                setStep(2);
            } else {
                alert('Please upload a PDF or DOCX file.');
            }
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const extractText = async (file) => {
        const name = file.name.toLowerCase();
        if (name.endsWith('.docx')) {
            const mammoth = await import('mammoth');
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            return result.value;
        } else {
            // PDF handling
            const pdfjsLib = await import('pdfjs-dist');
            const version = pdfjsLib.version || '4.2.67';
            pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                fullText += pageText + '\n';
            }
            return fullText;
        }
    };

    const analyzeContract = async () => {
        if (!userName.trim()) {
            alert('Please enter your name.');
            return;
        }

        setStep(3);
        setIsProcessing(true);
        setProgress(10);
        setError(null);

        try {
            setProgress(20);
            const text = await extractText(file);
            setProgress(40);

            if (!text.trim()) {
                throw new Error('Could not extract text from the document.');
            }

            const systemPrompt = `You are a professional legal analyst specializing in contract review for non-legal users. 
      Your task is to analyze the provided contract from the perspective of "${userName}".
      
      Provide a structured JSON response with the following fields:
      - favorabilityScore: A number from 0 to 100 representing how favorable the contract is for ${userName}.
      - summary: A concise 2-3 sentence overview of the contract's fairness.
      - keyClauses: An array of objects { category: string, description: string, status: "Positive" | "Neutral" | "Negative" }. Categories should include: Obligations, Rights, Penalties, Termination, Payment, Liability.
      - risks: An array of objects { clause: string, explanation: string, riskLevel: "High" | "Medium" | "Low" }. These should be clauses that are unfavorable or unclear.
      - negotiationPoints: An array of strings providing actionable advice for improvement.
      - overallSentiment: "Favorable" | "Unfavorable" | "Balanced".

      Keep your language simple, avoiding legalese where possible. Focus on what ${userName} needs to know.`;

            setProgress(60);

            const response = await fetch(apiUrl('//ai/chat'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: `Analyze this contract: \n\n ${text.substring(0, 8000)}`, // Limit text size for API
                    systemPrompt: systemPrompt
                })
            });

            if (!response.ok) throw new Error('Failed to get analysis from AI service.');

            const data = await response.json();
            setProgress(90);

            // Attempt to parse JSON from AI response
            let parsedAnalysis;
            try {
                const jsonMatch = data.response.match(/\{[\s\S]*\}/);
                parsedAnalysis = JSON.parse(jsonMatch ? jsonMatch[0] : data.response);
            } catch (e) {
                parsedAnalysis = {
                    summary: data.response,
                    favorabilityScore: 50,
                    keyClauses: [],
                    risks: [],
                    negotiationPoints: [],
                    overallSentiment: "Balanced"
                };
            }

            setAnalysis(parsedAnalysis);
            setStep(4);
        } catch (err) {
            console.error(err);
            setError(err.message || 'An error occurred during analysis.');
            setStep(2);
        } finally {
            setIsProcessing(false);
            setProgress(100);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 70) return 'text-green-500';
        if (score >= 40) return 'text-yellow-500';
        return 'text-red-500';
    };

    const getRiskBadge = (level) => {
        switch (level) {
            case 'High': return 'bg-red-100 text-red-700 border-red-200';
            case 'Medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'Low': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg)] font-sans">
            <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-16 px-4 text-center shadow-lg">
                <h1 className="text-4xl md:text-5xl font-extrabold mb-4 animate-fade-in-down">AI Contract Analyzer</h1>

            </div>

            <div className="max-w-[900px] mx-auto px-4 py-12">
                <div className="flex justify-center mb-10">
                    {[1, 2, 3, 4].map((s) => (
                        <div key={s} className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-all duration-300 ${step >= s ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border)] text-[var(--muted)]'
                                }`}>
                                {step > s ? '✓' : s}
                            </div>
                            {s < 4 && <div className={`w-12 h-1 ${step > s ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`} />}
                        </div>
                    ))}
                </div>

                {step === 1 && (
                    <div
                        ref={dropZoneRef}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        className={`bg-[var(--card-bg)] border-3 border-dashed rounded-3xl p-16 text-center transition-all duration-300 transform hover:scale-[1.01] ${isDragging ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border)]'
                            }`}
                    >
                        <div className="text-7xl mb-6">📄</div>
                        <h2 className="text-2xl font-bold text-[var(--fg)] mb-4">Upload your contract</h2>
                        <p className="text-[var(--muted)] mb-8">PDF or DOCX files supported</p>
                        <button
                            onClick={() => fileInputRef.current.click()}
                            className="px-10 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
                        >
                            Select File
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            accept=".pdf,.docx"
                            onChange={handleFileSelect}
                        />
                    </div>
                )}

                {step === 2 && (
                    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-10 shadow-2xl max-w-xl mx-auto animate-fade-in">
                        <h2 className="text-2xl font-bold mb-6 text-[var(--fg)]">Almost there...</h2>
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-[var(--fg)] mb-2 uppercase tracking-wide">
                                Who are you in this contract?
                            </label>
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                className="w-full px-6 py-4 bg-[var(--bg)] border border-[var(--border)] rounded-2xl text-[var(--fg)] text-lg focus:ring-4 focus:ring-[var(--accent-soft)] focus:border-[var(--accent)] outline-none transition-all"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                            />
                            <p className="text-xs text-[var(--muted)] mt-2 italic">We need this to analyze the contract from your perspective.</p>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setStep(1)}
                                className="flex-1 py-4 bg-[var(--bg)] text-[var(--fg)] font-bold rounded-2xl border border-[var(--border)] hover:bg-[var(--accent-soft)] transition-all"
                            >
                                Back
                            </button>
                            <button
                                onClick={analyzeContract}
                                className="flex-[3] py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                            >
                                Start AI Analysis
                            </button>
                        </div>
                        {error && <p className="mt-4 text-red-500 text-sm text-center font-medium">⚠️ {error}</p>}
                    </div>
                )}

                {step === 3 && (
                    <div className="text-center py-20 animate-pulse">
                        <div className="relative w-32 h-32 mx-auto mb-8">
                            <div className="absolute inset-0 border-4 border-[var(--accent-soft)] rounded-full" />
                            <div
                                className="absolute inset-0 border-4 border-t-[var(--accent)] rounded-full animate-spin"
                                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 50%, 0 50%)' }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center font-bold text-2xl text-[var(--accent)]">
                                {progress}%
                            </div>
                        </div>
                        <h2 className="text-3xl font-extrabold text-[var(--fg)] mb-4">Analyzing legal fine print...</h2>
                        <p className="text-[var(--muted)] text-lg">Our AI is reading every clause to protect your interests.</p>
                    </div>
                )}

                {step === 4 && analysis && (
                    <div className="space-y-8 animate-fade-in">
                        <div className="bg-[var(--card-bg)] rounded-3xl p-8 border border-[var(--border)] shadow-xl grid md:grid-cols-3 gap-8 items-center">
                            <div className="text-center">
                                <div className={`text-6xl font-black mb-2 ${getScoreColor(analysis.favorabilityScore)}`}>
                                    {analysis.favorabilityScore}%
                                </div>
                                <div className="text-xs font-bold text-[var(--muted)] uppercase tracking-widest">Favorability Score</div>
                                <div className={`mt-3 inline-block px-4 py-1 rounded-full text-xs font-bold uppercase ${analysis.overallSentiment === 'Favorable' ? 'bg-green-100 text-green-700' :
                                    analysis.overallSentiment === 'Unfavorable' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {analysis.overallSentiment}
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <h3 className="text-2xl font-bold text-[var(--fg)] mb-4">Review Summary</h3>
                                <p className="text-[var(--fg)] text-lg leading-relaxed opacity-80">{analysis.summary}</p>
                                <div className="mt-6 flex flex-wrap gap-4">
                                    <Link
                                        to="/sign-pdf"
                                        className="px-6 py-2 bg-[var(--accent)] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all no-underline"
                                    >
                                        Digital Signature →
                                    </Link>
                                    <button
                                        onClick={() => setStep(1)}
                                        className="px-6 py-2 bg-[var(--bg)] text-[var(--fg)] rounded-xl text-sm font-bold border border-[var(--border)] hover:bg-[var(--accent-soft)]"
                                    >
                                        Start New Analysis
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="bg-[var(--card-bg)] rounded-3xl p-8 border border-[var(--border)] shadow-lg">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <span className="text-2xl">⚠️</span> Red Flags & Risks
                                </h3>
                                <div className="space-y-4">
                                    {analysis.risks && analysis.risks.length > 0 ? analysis.risks.map((risk, i) => (
                                        <div key={i} className="p-5 border border-[var(--border)] rounded-2xl bg-[var(--bg)] hover:border-[var(--accent)] transition-all">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="font-bold text-[var(--fg)] leading-tight">{risk.clause}</span>
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getRiskBadge(risk.riskLevel)}`}>
                                                    {risk.riskLevel}
                                                </span>
                                            </div>
                                            <p className="text-sm text-[var(--muted)]">{risk.explanation}</p>
                                        </div>
                                    )) : (
                                        <p className="text-[var(--muted)] italic">No significant risks identified.</p>
                                    )}
                                </div>
                            </div>

                            <div className="bg-[var(--card-bg)] rounded-3xl p-8 border border-[var(--border)] shadow-lg">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <span className="text-2xl">⚖️</span> Key Clauses Recap
                                </h3>
                                <div className="space-y-4">
                                    {analysis.keyClauses && analysis.keyClauses.map((clause, i) => (
                                        <div key={i} className="flex gap-4 items-start p-4 hover:bg-[var(--accent-soft)] rounded-2xl transition-all">
                                            <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${clause.status === 'Positive' ? 'bg-green-500' :
                                                clause.status === 'Negative' ? 'bg-red-500' : 'bg-yellow-500'
                                                }`} />
                                            <div>
                                                <div className="font-bold text-sm text-[var(--fg)]">{clause.category}</div>
                                                <p className="text-xs text-[var(--muted)] leading-relaxed">{clause.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-[#667eea] to-[#764ba2] rounded-3xl p-10 text-white shadow-2xl">
                            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                <span className="text-3xl">💡</span> Negotiation Strategy
                            </h3>
                            <div className="grid md:grid-cols-2 gap-6">
                                {analysis.negotiationPoints && analysis.negotiationPoints.map((point, i) => (
                                    <div key={i} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:scale-[1.02] transition-all">
                                        <div className="flex gap-4">
                                            <span className="font-black text-2xl opacity-50">{i + 1}</span>
                                            <p className="font-medium text-lg leading-snug">{point}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="max-w-[900px] mx-auto px-4 pb-12">


                <div className='mt-12'>
                    <RelatedTools currentToolHref="/contract-analyzer" />
                </div>

                {/* Content Sections */}
                <div className="mt-12 space-y-8 text-[var(--fg)]">
                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                            AI Contract Review Tool – Instantly Review & Understand Contracts Online
                        </h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            Managing contracts manually can be time-consuming and error-prone. An AI contract review tool helps automate the process by analyzing agreements, identifying key clauses, and summarizing important information within seconds.
                        </p>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            This AI contract analysis tool works as an advanced contract analyzer and contract AI tool that allows users to review contracts, agreements, and legal documents quickly and accurately.
                        </p>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            Whether you are a business professional, freelancer, or legal advisor, this contract review AI system helps you identify obligations, deadlines, risks, and payment terms efficiently.
                        </p>
                        <p className="text-base sm:text-lg leading-relaxed">
                            If you are searching for reliable contract analysis software or an automated contract analysis solution, this AI contract analyzer provides a fast, accurate, and easy-to-use platform.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">What is an AI Contract Analyzer?</h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            An AI contract analyzer is an intelligent contract analysis tool that uses artificial intelligence to examine legal documents and extract critical information automatically.
                        </p>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            Instead of manually reviewing long agreements, the AI contract review tool scans contracts and highlights important details such as:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-base sm:text-lg ml-4 mb-4">
                            <li>Key clauses</li>
                            <li>Payment terms</li>
                            <li>Renewal and expiration dates</li>
                            <li>Obligations and responsibilities</li>
                            <li>Risks and penalties</li>
                        </ul>
                        <p className="text-base sm:text-lg leading-relaxed">
                            Using AI contract analysis, businesses and individuals can understand complex legal documents much faster.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Why Use an AI Contract Analysis Tool?</h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            Using an AI contract analysis tool provides several advantages compared to manual contract review.
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-base sm:text-lg ml-4 mb-4">
                            <li>Saves time on manual contract review</li>
                            <li>Reduces the risk of missing critical clauses</li>
                            <li>Clearly identifies obligations and responsibilities</li>
                            <li>Simplifies legal document management</li>
                            <li>Improves decision-making with quick insights</li>
                        </ul>
                        <p className="text-base sm:text-lg leading-relaxed">
                            With automated contract analysis, users can review contracts instantly without needing deep legal expertise.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">How to Use the AI Contract Review Tool</h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            Using this contract AI tool is simple and requires only a few steps.
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-base sm:text-lg ml-4 mb-4">
                            <li>Upload your contract document or paste the contract text</li>
                            <li>Click the analyze button to start the AI contract analysis</li>
                            <li>Review the extracted key clauses and summarized insights</li>
                            <li>Take action based on the analysis results</li>
                        </ul>
                        <p className="text-base sm:text-lg leading-relaxed">
                            The AI contract analyzer processes documents quickly and provides clear, easy-to-understand summaries.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6">Key Features of the AI Contract Analyzer</h2>
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xl font-bold mb-2">1. Quick Contract Review</h3>
                                <p className="text-base sm:text-lg leading-relaxed">
                                    The contract review AI system analyzes contracts within seconds and extracts relevant information automatically.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">2. Key Clause Extraction</h3>
                                <p className="text-base sm:text-lg leading-relaxed mb-2">The contract analysis software highlights essential sections including:</p>
                                <ul className="list-disc list-inside space-y-1 text-base sm:text-lg ml-4">
                                    <li>Payment terms</li>
                                    <li>Legal obligations</li>
                                    <li>Contract deadlines</li>
                                    <li>Penalty clauses</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">3. Risk Identification</h3>
                                <p className="text-base sm:text-lg leading-relaxed">
                                    The AI contract analysis tool detects potential risks, problematic clauses, and legal concerns within agreements.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">4. Easy-to-Use Interface</h3>
                                <p className="text-base sm:text-lg leading-relaxed">
                                    The contract analyzer allows users to upload documents or paste contract text for instant analysis.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">5. Free and Online Access</h3>
                                <p className="text-base sm:text-lg leading-relaxed">
                                    This contract AI tool works directly in your browser and does not require any software installation.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Who Should Use This Contract Analysis Tool?</h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            This AI contract review tool is ideal for professionals and individuals who frequently work with agreements.
                        </p>
                        <ul className="list-disc list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-base sm:text-lg ml-4 mb-4">
                            <li>Business owners</li>
                            <li>Freelancers and consultants</li>
                            <li>Legal professionals</li>
                            <li>Contract managers</li>
                            <li>Procurement teams</li>
                            <li>Anyone handling legal agreements</li>
                        </ul>
                        <p className="text-base sm:text-lg leading-relaxed">
                            Using AI contract analysis software helps users save time and avoid costly contract mistakes.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Common Use Cases of AI Contract Analysis</h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            The automated contract analysis system can be used in many real-world situations.
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-base sm:text-lg ml-4 mb-4">
                            <li>Reviewing employment contracts</li>
                            <li>Analyzing vendor or supplier agreements</li>
                            <li>Checking legal obligations in business contracts</li>
                            <li>Summarizing lease or rental agreements</li>
                            <li>Extracting important deadlines and clauses</li>
                        </ul>
                        <p className="text-base sm:text-lg leading-relaxed">
                            The AI contract analyzer ensures faster and more efficient contract management.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6">Contract Analyzer vs Manual Contract Review</h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-6">
                            Manual contract review often takes significant time and may overlook critical details. A modern AI contract analysis tool improves the process significantly.
                        </p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-[var(--border)]">
                                        <th className="py-3 px-4 font-bold bg-[var(--bg)]">Manual Review</th>
                                        <th className="py-3 px-4 font-bold bg-[var(--bg)]">AI Contract Analyzer Tool</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-3 px-4 text-sm sm:text-base">Time-consuming process</td>
                                        <td className="py-3 px-4 text-sm sm:text-base font-semibold">Instant contract analysis</td>
                                    </tr>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-3 px-4 text-sm sm:text-base">Easy to miss important clauses</td>
                                        <td className="py-3 px-4 text-sm sm:text-base font-semibold">Key clauses automatically highlighted</td>
                                    </tr>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-3 px-4 text-sm sm:text-base">Higher risk of human error</td>
                                        <td className="py-3 px-4 text-sm sm:text-base font-semibold">Accurate insights using AI</td>
                                    </tr>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-3 px-4 text-sm sm:text-base">Requires legal expertise</td>
                                        <td className="py-3 px-4 text-sm sm:text-base font-semibold">Simplified for non-experts</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <p className="text-base sm:text-lg leading-relaxed mt-6">
                            Using contract review AI increases efficiency and reduces legal risks.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Benefits of Using an AI Contract Review Tool</h2>
                        <ul className="list-disc list-inside space-y-2 text-base sm:text-lg ml-4 mb-4">
                            <li>Saves hours of manual contract review</li>
                            <li>Highlights critical clauses instantly</li>
                            <li>Reduces legal and financial risks</li>
                            <li>Easy and fast contract analysis</li>
                            <li>Free and browser-based access</li>
                        </ul>
                        <p className="text-base sm:text-lg leading-relaxed">
                            A reliable AI contract analysis tool provides a practical solution for managing contracts effectively.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6">Frequently Asked Questions (FAQs)</h2>
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xl font-bold mb-2">Is this tool suitable for legal professionals?</h3>
                                <p className="text-base sm:text-lg leading-relaxed text-[var(--muted)]">
                                    Yes. Legal professionals can use this AI contract analyzer to quickly review contracts and identify important sections before detailed analysis.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Can I analyze long contracts?</h3>
                                <p className="text-base sm:text-lg leading-relaxed text-[var(--muted)]">
                                    Yes. The contract analysis tool can process contracts of any length and extract important insights automatically.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Is the AI contract review tool free to use?</h3>
                                <p className="text-base sm:text-lg leading-relaxed text-[var(--muted)]">
                                    Yes. This contract AI tool is completely free and accessible online.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Do I need to install software?</h3>
                                <p className="text-base sm:text-lg leading-relaxed text-[var(--muted)]">
                                    No. The contract analysis software works directly in your web browser without installation.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Conclusion</h2>
                        <p className="text-base sm:text-lg leading-relaxed mb-4">
                            The AI contract review tool is a fast, reliable, and efficient solution for reviewing contracts online. Using AI contract analysis and automated contract analysis, users can quickly identify key clauses, obligations, and risks without manually reading lengthy agreements.
                        </p>
                        <p className="text-base sm:text-lg leading-relaxed">
                            Whether you are a business owner, freelancer, or legal professional, this contract analyzer and contract analysis tool helps simplify contract management while saving time and reducing legal risks.
                        </p>
                    </section>
                </div>
                <div className="mt-12 text-center">
                    <Link to="/" className="text-[var(--accent)] hover:underline font-bold">
                        ← Back to Home
                    </Link>
                </div>
            </div>

            <style>{`
        @keyframes fade-in-down {
          0% { opacity: 0; transform: translateY(-20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .animate-fade-in-down { animation: fade-in-down 0.8s ease-out; }
        .animate-fade-in { animation: fade-in 1s ease-out; }
      `}</style>
        </div>
    );
};

export default ContractAnalyzer;

import OpenAI from 'openai';

// Lazy-initialize so the server doesn't crash at startup if key is missing
let _openai = null;
const getOpenAI = () => {
    if (!_openai) {
        _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    return _openai;
};

const requireKey = (res) => {
    if (!process.env.OPENAI_API_KEY) {
        res.status(500).json({ error: 'OpenAI API key is not configured on the server.' });
        return false;
    }
    return true;
};

// Helper for safe JSON parsing from AI responses
const extractJSON = (text) => {
    try {
        // Try direct parse first
        return JSON.parse(text);
    } catch (e) {
        // If it fails, try to find JSON block { ... } or [ ... ]
        const match = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        if (match) {
            try {
                return JSON.parse(match[0]);
            } catch (innerError) {
                console.error('JSON Extract Error:', innerError, 'Original Text:', text);
                throw new Error('Failed to parse AI JSON response');
            }
        }
        console.error('No JSON found in text:', text);
        throw new Error('No JSON found in AI response');
    }
};

// Generic chat endpoint
export const chatWithAI = async (req, res) => {
    if (!requireKey(res)) return;
    const { message, systemPrompt } = req.body;
    try {
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: systemPrompt || 'You are a helpful assistant.' },
                { role: 'user', content: message }
            ],
        });
        res.json({ response: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to get AI response', details: error.message });
    }
};

// Homework solver
export const solveHomework = async (req, res) => {
    if (!requireKey(res)) return;
    const { problem, subject } = req.body;
    try {
        const prompt = `Subject: ${subject}\nProblem: ${problem}\n\nPlease provide a step-by-step solution and explanation.`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an expert tutor that provides clear, step-by-step solutions to homework problems.' },
                { role: 'user', content: prompt }
            ],
        });
        const fullResponse = completion.choices[0].message.content;
        res.json({ problem, method: 'AI-Powered Analysis', solution: fullResponse, explanation: 'Provided by AI Tutor', practiceQuestions: 'Review the steps above to master this concept.' });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to solve homework', details: error.message });
    }
};

// Image homework
export const solveHomeworkImage = async (req, res) => {
    if (!requireKey(res)) return;
    const { subject = 'general' } = req.body;
    const file = req.file;
    try {
        if (!file) return res.status(400).json({ error: 'No image uploaded' });

        const simulatedContext = `[Image: ${file.originalname}]`;
        const prompt = `Solve this ${subject} homework problem from an image (Context: ${simulatedContext}). Return ONLY a JSON object with fields: 'problem' (the detected text), 'solution' (step-by-step), and 'explanation'.`;

        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }],
        });

        const parsed = extractJSON(completion.choices[0].message.content);
        res.json(parsed);
    } catch (error) {
        console.error('Solve Homework Image Error:', error);
        res.status(500).json({ error: 'Failed to solve homework from image', details: error.message });
    }
};

// Practice / worksheet generator
export const practiceGenerator = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, difficulty = 'medium', count = 10, type = 'mixed' } = req.body;
    try {
        const prompt = `Create a ${difficulty} difficulty practice worksheet on "${topic}". Include ${count} ${type} questions with an answer key.`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: 'You are an expert teacher who creates educational worksheets.' },
                { role: 'user', content: prompt }
            ],
        });
        const text = completion.choices[0].message.content;
        // Split at "Answer Key" if present
        const parts = text.split(/answer key/i);
        res.json({ worksheet: parts[0] || text, answers: parts[1] || 'See above for answers.' });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to generate worksheet', details: error.message });
    }
};

// Quiz maker
export const quizMaker = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, difficulty = 'medium', count = 5 } = req.body;
    try {
        const prompt = `Create ${count} multiple-choice quiz questions about "${topic}" at ${difficulty} difficulty. For each question provide 4 options (A, B, C, D) and mark the correct answer.`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an educational quiz creator.' },
                { role: 'user', content: prompt }
            ],
        });
        res.json({ quiz: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to create quiz', details: error.message });
    }
};

// Quiz grading
export const quizGrade = async (req, res) => {
    if (!requireKey(res)) return;
    const { quiz, answers } = req.body;
    try {
        const prompt = `Grade the following quiz answers and provide feedback:\n\nQuiz:\n${quiz}\n\nStudent Answers:\n${answers}\n\nProvide a score and feedback for each answer.`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an educational grader providing constructive feedback.' },
                { role: 'user', content: prompt }
            ],
        });
        res.json({ feedback: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to grade quiz', details: error.message });
    }
};

// Reading assistant
export const readingAssistant = async (req, res) => {
    if (!requireKey(res)) return;
    const { text, action = 'summarize' } = req.body;
    try {
        const actions = {
            summarize: 'Summarize this text clearly and concisely.',
            analyze: 'Analyze the main themes and key points of this text.',
            simplify: 'Rewrite this text in simpler language suitable for a younger reader.',
            questions: 'Generate 5 comprehension questions based on this text.'
        };
        const instruction = actions[action] || actions.summarize;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are a helpful reading assistant.' },
                { role: 'user', content: `${instruction}\n\nText:\n${text}` }
            ],
        });
        res.json({ result: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to process text', details: error.message });
    }
};

// Reading (file upload fallback - text only)
export const readingFile = async (req, res) => {
    if (!requireKey(res)) return;
    const { level = 'middle' } = req.body;
    const file = req.file;
    try {
        if (!file) return res.status(400).json({ error: 'No file uploaded' });

        const simulatedText = `[Content of ${file.originalname}]`;
        const prompt = `Analyze this ${level} level text (Context: ${simulatedText}). Return ONLY a JSON object with: 'summary', 'vocabulary' (list), and 'comprehension' (3 questions).`;

        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }],
        });

        const parsed = extractJSON(completion.choices[0].message.content);
        res.json(parsed);
    } catch (error) {
        console.error('Reading File Error:', error);
        res.status(500).json({ error: 'Failed to analyze reading file', details: error.message });
    }
};

// Science lab
export const scienceLab = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, level = 'high school' } = req.body;
    try {
        const prompt = `Simulate a science lab experiment about "${topic}" for ${level} students. Describe the materials, procedure, expected results, and key concepts learned.`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are a science teacher simulating lab experiments.' },
                { role: 'user', content: prompt }
            ],
        });
        res.json({ experiment: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to simulate lab', details: error.message });
    }
};

// Essay helper
export const essayHelper = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, type = 'argumentative', length = 'medium', action = 'write' } = req.body;
    try {
        const wordLen = length === 'short' ? 300 : length === 'long' ? 800 : 500;
        const prompt = action === 'outline'
            ? `Create a detailed outline for a ${type} essay about "${topic}".`
            : `Write a ${wordLen}-word ${type} essay about "${topic}". Include an introduction, body paragraphs, and conclusion.`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an expert essay writer and writing tutor.' },
                { role: 'user', content: prompt }
            ],
        });
        res.json({ essay: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to generate essay', details: error.message });
    }
};

// Flashcard builder
export const flashcardBuilder = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, count = 10 } = req.body;
    try {
        const prompt = `Create ${count} flashcards for studying "${topic}". Format each as:\nQ: [question]\nA: [answer]\n`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an educational flashcard creator.' },
                { role: 'user', content: prompt }
            ],
        });
        res.json({ flashcards: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to create flashcards', details: error.message });
    }
};

// Flashcard file upload
export const flashcardFile = async (req, res) => {
    if (!requireKey(res)) return;
    const file = req.file;
    try {
        if (!file) return res.status(400).json({ error: 'No file uploaded' });

        const simulatedText = `[Content of ${file.originalname}]`;
        const prompt = `Create 5 educational flashcards based on this file (Context: ${simulatedText}). Return ONLY a JSON object with a 'flashcards' field (array of objects with 'front' and 'back').`;

        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }],
        });

        const parsed = extractJSON(completion.choices[0].message.content);
        res.json({ flashcards: parsed.flashcards || [] });
    } catch (error) {
        console.error('Flashcard File Error:', error);
        res.status(500).json({ error: 'Failed to create flashcards from file', details: error.message });
    }
};

// Exam analyzer
export const examAnalyzer = async (req, res) => {
    if (!requireKey(res)) return;
    const { content, type = 'analyze' } = req.body;
    try {
        const prompt = `Analyze this exam/text and provide: key topics covered, difficulty level, what to study, and predictions for likely exam questions:\n\n${content}`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an exam preparation expert.' },
                { role: 'user', content: prompt }
            ],
        });
        res.json({ analysis: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to analyze exam', details: error.message });
    }
};

// Lesson maker
export const lessonMaker = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, gradeLevel = 'middle school', duration = '45 minutes' } = req.body;
    try {
        const prompt = `Create a complete ${duration} lesson plan for teaching "${topic}" to ${gradeLevel} students. Include objectives, materials, introduction, main activities, assessment, and homework.`;
        const completion = await getOpenAI().chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an experienced teacher creating lesson plans.' },
                { role: 'user', content: prompt }
            ],
        });
        res.json({ lesson: completion.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error);
        res.status(500).json({ error: 'Failed to create lesson', details: error.message });
    }
};

// Kids endpoints (all use a friendly, age-appropriate AI persona)
const kidsAI = async (systemPrompt, userPrompt, res) => {
    const completion = await getOpenAI().chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ],
    });
    return completion.choices[0].message.content;
};

export const kidsStory = async (req, res) => {
    if (!requireKey(res)) return;
    const { character = 'a brave hero', setting = 'a magical place', problem = 'an adventure', ending = 'a happy ending' } = req.body;
    try {
        const prompt = `Write a short, engaging story for a child. Return ONLY a JSON object with a 'story' field. 
        Details: Character: ${character}, Setting: ${setting}, Problem: ${problem}, Ending: ${ending}.`;

        const result = await kidsAI('You are a magical storyteller for children aged 5-12. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);
        res.json({ story: parsed.story });
    } catch (error) {
        console.error('Kids Story Error:', error);
        res.status(500).json({ error: 'Failed to create story', details: error.message });
    }
};

export const kidsChat = async (req, res) => {
    if (!requireKey(res)) return;
    const { message } = req.body;
    try {
        const result = await kidsAI(
            'You are a friendly, safe AI chatbot for children aged 5-12. Keep all responses positive, educational, and age-appropriate.',
            message
        );
        res.json({ response: result });
    } catch (error) {
        console.error('Kids Chat Error:', error);
        res.status(500).json({ error: 'Failed to get chat response', details: error.message });
    }
};

export const kidsSpelling = async (req, res) => {
    if (!requireKey(res)) return;
    const { word, action = 'check' } = req.body;
    try {
        const prompt = action === 'flashcard'
            ? `Give a kid-friendly spelling and vocabulary lesson for the word "${word}". Return ONLY a JSON object with: definition, phonetic (pronunciation), exampleSentence, and memoryTip.`
            : `Check the spelling of the word "${word}". Return ONLY a JSON object with: 
            correct (boolean), 
            correctSpelling (string, if correct is false), 
            meaning (short definition), 
            example (usage in a sentence), 
            suggestion (fun vocabulary tip).`;

        const result = await kidsAI('You are a friendly spelling and vocabulary coach for kids. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);

        // Map fields to match frontend expectations
        res.json({
            correct: parsed.correct,
            correctSpelling: parsed.correctSpelling,
            phonetic: parsed.phonetic,
            meaning: parsed.meaning || parsed.definition,
            example: parsed.example || parsed.exampleSentence,
            suggestion: parsed.suggestion || parsed.memoryTip
        });
    } catch (error) {
        console.error('Kids Spelling Error:', error);
        res.status(500).json({ error: 'Failed to process spelling/vocabulary request', details: error.message });
    }
};

export const kidsReading = async (req, res) => {
    if (!requireKey(res)) return;
    const { text, action = 'explain' } = req.body;
    try {
        const prompt = action === 'quiz'
            ? `Create a fun quiz for kids based on this text. Return ONLY a JSON object with a 'quiz' field (string with the quiz content).\n\nText:\n${text}`
            : `Explain this text to a child in a fun and simple way. Return ONLY a JSON object with an 'explanations' field (string with the explanation).\n\nText:\n${text}`;

        const result = await kidsAI('You are a friendly reading buddy for children aged 5-12. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);
        res.json(parsed);
    } catch (error) {
        console.error('Kids Reading Error:', error);
        res.status(500).json({ error: 'Failed to process reading request', details: error.message });
    }
};

export const kidsMath = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, level = 1, count = 1 } = req.body;
    try {
        const difficulty = level === 3 ? 'hard' : level === 2 ? 'medium' : 'easy';
        const prompt = `Create ${count} ${topic} problems for a kid at ${difficulty} level. Return ONLY a JSON object with a 'questions' field, which is an array of objects. Each object should have 'question' (e.g., "What is 5 + 3?") and 'answer' (number).`;

        const result = await kidsAI('You are a fun math tutor for kids. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);
        res.json({ questions: parsed.questions || [] });
    } catch (error) {
        console.error('Kids Math Error:', error);
        res.status(500).json({ error: 'Failed to generate math questions', details: error.message });
    }
};

export const kidsHomework = async (req, res) => {
    if (!requireKey(res)) return;
    const { problem, subject = 'general' } = req.body;
    const file = req.file;

    try {
        let prompt;
        if (file) {
            const simulatedContext = `[Image: ${file.originalname}]`;
            prompt = `Help a child with this ${subject} homework from an image (Context: ${simulatedContext}). Return ONLY a JSON object with two fields: 'hints' (gentle clues to help them think) and 'steps' (simple, easy-to-follow steps to the solution).`;
        } else {
            prompt = `Help a child with this ${subject} homework: "${problem}". Return ONLY a JSON object with two fields: 'hints' (gentle clues to help them think) and 'steps' (simple, easy-to-follow steps to the solution).`;
        }

        const result = await kidsAI('You are a friendly, encouraging homework helper for children aged 5-12. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);
        res.json({
            hints: parsed.hints,
            steps: parsed.steps
        });
    } catch (error) {
        console.error('Kids Homework Error:', error);
        res.status(500).json({ error: 'Failed to help with homework', details: error.message });
    }
};

export const kidsFlashcards = async (req, res) => {
    if (!requireKey(res)) return;
    const { topic, count = 5 } = req.body;
    try {
        const prompt = `Create ${count} fun, visual flashcards for kids about "${topic}". Return ONLY a JSON object with a 'flashcards' field, which is an array of objects. Each object MUST have: 'emoji', 'word', 'pronunciation', and 'meaning'.`;

        const result = await kidsAI('You are a fun educational flashcard creator for children. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);
        res.json({ flashcards: parsed.flashcards || [] });
    } catch (error) {
        console.error('Kids Flashcards Error:', error);
        res.status(500).json({ error: 'Failed to create flashcards', details: error.message });
    }
};

export const kidsTutor = async (req, res) => {
    if (!requireKey(res)) return;
    const { subject = 'General', action = 'start', question, emotion = 'neutral' } = req.body;
    try {
        const prompt = question
            ? `Answer this question: "${question}" for a child feeling ${emotion}. Subject: ${subject}. Return ONLY a JSON object with a 'content' field.`
            : `Perform as a friendly tutor for a child. Subject: ${subject}. Action: ${action}. Return ONLY a JSON object with a 'content' field.`;

        const result = await kidsAI('You are a warm, empathetic AI tutor for children. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);
        res.json({ content: parsed.content || parsed.response });
    } catch (error) {
        console.error('Kids Tutor Error:', error);
        res.status(500).json({ error: 'Failed to get tutor response', details: error.message });
    }
};

export const kidsDrawing = async (req, res) => {
    if (!requireKey(res)) return;
    const { description, style = 'cartoon' } = req.body;
    try {
        const prompt = `Provide step-by-step drawing instructions for a child to draw: "${description}" in a ${style} style. Return ONLY a JSON object with two fields: 'instructions' (the steps) and 'tips' (helpful hints).`;

        const result = await kidsAI('You are a fun art teacher for children. You MUST return ONLY valid JSON.', prompt);
        const parsed = extractJSON(result);
        res.json({
            instructions: parsed.instructions,
            tips: parsed.tips
        });
    } catch (error) {
        console.error('Kids Drawing Error:', error);
        res.status(500).json({ error: 'Failed to generate drawing guide', details: error.message });
    }
};

// --- WATERMARK AI ANALYZER ---
export const analyzeWatermark = async (req, res) => {
    if (!requireKey(res)) return;
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No image uploaded for analysis' });

    try {
        const base64Image = file.buffer.toString('base64');
        const prompt = `Analyze this image and identify all watermarks, logos, or semi-transparent stamps that are intended to be removed. 
        For each watermark, provide a bounding box as relative coordinates [minX, minY, maxX, maxY] where 0 is left/top and 100 is right/bottom.
        Return ONLY a JSON object with an array 'masks' like: {"masks": [[x1, y1, x2, y2], ...]}`;

        const response = await getOpenAI().chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: `Analyze this document/image. Identify all watermarks, stamps, or logos. 
                        Provide relative bounding boxes [minX, minY, maxX, maxY] (0-100).
                        Also, provide a short 'insight' string explaining why these were flagged (e.g., "Found semi-transparent text overlaying the center").
                        Return ONLY JSON: {"masks": [[x1,y1,x2,y2], ...], "insights": "..."}` },
                        {
                            type: 'image_url',
                            image_url: { url: `data:image/jpeg;base64,${base64Image}` }
                        }
                    ]
                }
            ],
            max_tokens: 500
        });

        const parsed = extractJSON(response.choices[0].message.content);
        res.json(parsed);
    } catch (error) {
        console.error('Watermark Analysis Error:', error);
        res.status(500).json({ error: 'Failed to analyze watermark with AI', details: error.message });
    }
};

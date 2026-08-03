import express from 'express';
import multer from 'multer';
import {
    chatWithAI,
    solveHomework,
    solveHomeworkImage,
    practiceGenerator,
    quizMaker,
    quizGrade,
    readingAssistant,
    readingFile,
    scienceLab,
    essayHelper,
    flashcardBuilder,
    flashcardFile,
    examAnalyzer,
    lessonMaker,
    kidsStory,
    kidsChat,
    kidsSpelling,
    kidsReading,
    kidsMath,
    kidsHomework,
    kidsFlashcards,
    kidsTutor,
    kidsDrawing,
    analyzeWatermark,
} from '../controllers/aiController.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// General AI
router.post('/chat', chatWithAI);

// Education Tools
router.post('/homework', solveHomework);
router.post('/homework-image', upload.single('image'), solveHomeworkImage);
router.post('/practice-generator', practiceGenerator);
router.post('/quiz-maker', quizMaker);
router.post('/quiz-grade', quizGrade);
router.post('/reading', readingAssistant);
router.post('/reading-file', upload.single('file'), readingFile);
router.post('/science-lab', scienceLab);
router.post('/essay-helper', essayHelper);
router.post('/flashcard', flashcardBuilder);
router.post('/flashcard-file', upload.single('file'), flashcardFile);
router.post('/exam-analyzer', examAnalyzer);
router.post('/lesson-maker', lessonMaker);

// Kids Tools
router.post('/kids-story', kidsStory);
router.post('/kids-chat', kidsChat);
router.post('/kids-spelling', kidsSpelling);
router.post('/kids-reading', kidsReading);
router.post('/kids-math', kidsMath);
router.post('/kids-homework', upload.single('image'), kidsHomework);
router.post('/kids-flashcards', kidsFlashcards);
router.post('/kids-tutor', kidsTutor);
router.post('/kids-drawing', kidsDrawing);

// Watermark AI
router.post('/watermark-analyze', upload.single('image'), analyzeWatermark);

export default router;

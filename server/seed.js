import { initFirebase, getDb } from './lib/firebase.js';
import dotenv from 'dotenv';

dotenv.config();
initFirebase();

async function seedIPOs() {
  const db = getDb();
  const ipos = [
    {
      name: 'Nexus Quantum Computing',
      symbol: 'NQC.NS',
      band: '₹1,250 - ₹1,300',
      minInvest: 18200,
      lot: 14,
      sub: '14.2x',
      status: 'OPEN',
      closes: 'Today'
    },
    {
      name: 'Aero Dynamics Ltd.',
      symbol: 'AERO.NS',
      band: '₹450 - ₹475',
      minInvest: 14250,
      lot: 30,
      sub: '0.8x',
      status: 'OPEN',
      day: 2
    },
    {
      name: 'EcoEnergy Solutions',
      symbol: 'ECO.NS',
      band: 'TBA',
      minInvest: 0,
      lot: 0,
      sub: '-',
      status: 'UPCOMING',
      estSize: '₹2,400 Cr'
    }
  ];

  const batch = db.batch();
  const collection = db.collection('ipos');
  
  // Clear existing
  const snapshot = await collection.get();
  snapshot.docs.forEach(doc => batch.delete(doc.ref));
  
  // Add new
  ipos.forEach(ipo => {
    const ref = collection.doc();
    batch.set(ref, ipo);
  });

  await batch.commit();
  console.log('IPOs seeded successfully');
}

async function seedAcademy() {
  const db = getDb();
  const modules = [
    {
      id: 'bas-1',
      title: 'Introduction to Stock Markets',
      level: 'Beginner',
      description: 'Master the fundamental concepts of equity markets, exchanges (NSE/BSE), and how public companies work.',
      videoUrl: 'https://www.youtube.com/embed/Xn7KWR9EOGQ',
      quizzes: [
        { id: 'q1', question: 'What is the primary role of a stock exchange?', options: ['Lending money', 'Platform for trading shares', 'Printing currency', 'Company management'], correctAnswer: 1 },
        { id: 'q2', question: 'What does IPO stand for?', options: ['Investor Price Order', 'Integrated Public Office', 'Initial Public Offering', 'Internal Profit Option'], correctAnswer: 2 }
      ]
    },
    {
      id: 'tech-1',
      title: 'Candlestick Charting Basics',
      level: 'Intermediate',
      description: 'Learn to read price action, identify bullish/bearish markers, and understand OHLC data like a pro.',
      videoUrl: 'https://www.youtube.com/embed/miaGZZusRnE',
      quizzes: [
        { id: 'q3', question: 'What does a red candle indicate?', options: ['Price Up', 'Price Down', 'No Change', 'Market Closed'], correctAnswer: 1 }
      ]
    },
    {
      id: 'risk-1',
      title: 'Risk & Money Management',
      level: 'Advanced',
      description: 'The secret to professional trading: Position sizing, stop-loss strategy, and managing psychological bias.',
      videoUrl: 'https://www.youtube.com/embed/qN0-ltRAcV4',
      quizzes: [
        { id: 'q4', question: 'What is a Stop-Loss?', options: ['Profit target', 'Automatic sell at loss limit', 'Market opening time', 'Dividend type'], correctAnswer: 1 }
      ]
    }
  ];

  const batch = db.batch();
  const collection = db.collection('academy');
  
  // Clear existing
  const snapshot = await collection.get();
  snapshot.docs.forEach(doc => batch.delete(doc.ref));
  
  // Add new
  modules.forEach(m => {
    const { id, ...data } = m;
    batch.set(collection.doc(id), data);
  });

  await batch.commit();
  console.log('Academy seeded successfully');
}

async function runSeed() {
  await seedIPOs();
  await seedAcademy();
}

runSeed().catch(console.error);

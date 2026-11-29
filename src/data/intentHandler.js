// src/data/intentHandler.js
// Maps user input (Kannada / mixed) → response objects

import { demoBill, govSchemes, farmingTips } from './demoData.js';

function matchAny(q, terms) {
  return terms.some((t) => q.includes(t));
}

export function handleIntent(raw) {
  const q = raw.toLowerCase().trim();

  /* ---- Electricity Bill ---- */
  if (matchAny(q, [
    'ವಿದ್ಯುತ್', 'electricity', 'ಬಿಲ್', 'bill', 'ಕರೆಂಟ್', 'current bill',
    'ಎಷ್ಟು ಬಂದಿದೆ', 'ಪಾವತಿ', 'payment',
  ])) {
    if (matchAny(q, ['ಕೊನೆಯ', 'due date', 'last date', 'due', 'ದಿನಾಂಕ'])) {
      return {
        text: `ನಿಮ್ಮ ವಿದ್ಯುತ್ ಬಿಲ್ ಪಾವತಿಸಲು ಕೊನೆಯ ದಿನಾಂಕ ${demoBill.dueDate} ಆಗಿದೆ. ದಯವಿಟ್ಟು ಸಮಯಕ್ಕೆ ಪಾವತಿಸಿ.`,
        type: 'billDue',
      };
    }
    if (matchAny(q, ['ಹೆಚ್ಚು ವಿವರ', 'ವಿವರ', 'explain', 'detail', 'ಇನ್ನಷ್ಟು'])) {
      return {
        text: `ನಿಮ್ಮ ಮಾದರಿ ವಿದ್ಯುತ್ ಬಿಲ್ ವಿವರ:\n• ಹಿಂದಿನ ಬಾಕಿ: ₹${demoBill.previousBalance}\n• ಪ್ರಸ್ತುತ ಬಳಕೆ ಶುಲ್ಕ: ₹${demoBill.currentCharges}\n• ಒಟ್ಟು ಮೊತ್ತ: ₹${demoBill.totalAmount}\n• ಕೊನೆಯ ದಿನಾಂಕ: ${demoBill.dueDate}`,
        type: 'billDetail',
        showCard: true,
      };
    }
    return {
      text: `ನಿಮ್ಮ ಮಾದರಿ ವಿದ್ಯುತ್ ಬಿಲ್ ₹${demoBill.totalAmount} ಬಂದಿದೆ. ಹಿಂದಿನ ಬಾಕಿ ₹${demoBill.previousBalance} ಮತ್ತು ಪ್ರಸ್ತುತ ಶುಲ್ಕ ₹${demoBill.currentCharges} ಇದೆ. ಬಿಲ್ ಪಾವತಿಸಲು ಕೊನೆಯ ದಿನಾಂಕ ${demoBill.dueDate}.`,
      type: 'bill',
      showCard: true,
    };
  }

  /* ---- Hospital / Health ---- */
  if (matchAny(q, ['ಆಸ್ಪತ್ರೆ', 'hospital', 'ಆರೋಗ್ಯ', 'health', 'ವೈದ್ಯ', 'doctor', 'ಡಾಕ್ಟರ್'])) {
    if (matchAny(q, ['ಹತ್ತಿರ', 'nearby', 'near', 'ಸಮೀಪ'])) {
      return {
        text: 'ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳ ಪಟ್ಟಿ ನೀಡಲು ನಿಮ್ಮ ಸ್ಥಳ ಮಾಹಿತಿ ಅಗತ್ಯ. ಈ ಪ್ರೊಟೊಟೈಪ್‌ನಲ್ಲಿ ನೇರ ಸ್ಥಳ ಪ್ರವೇಶ ಲಭ್ಯವಿಲ್ಲ. Google Maps ನಲ್ಲಿ "ಹತ್ತಿರದ ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆ" ಎಂದು ಹುಡುಕಿ ಅಥವಾ ಸ್ಥಳೀಯ 108 ಸೇವೆಗೆ ಕರೆ ಮಾಡಿ.',
        type: 'health',
      };
    }
    return {
      text: 'ಆರೋಗ್ಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ 108 ಗೆ ಕರೆ ಮಾಡಿ. ಸಾಮಾನ್ಯ ತಪಾಸಣೆಗೆ ಸ್ಥಳೀಯ ಸರ್ಕಾರಿ PHC ಸಂಪರ್ಕಿಸಿ. ಈ ಅಪ್ಲಿಕೇಶನ್ ವೈದ್ಯಕೀಯ ಸಲಹೆ ನೀಡುವುದಿಲ್ಲ.',
      type: 'health',
    };
  }

  /* ---- Government Schemes ---- */
  if (matchAny(q, ['ಯೋಜನೆ', 'scheme', 'ಸರ್ಕಾರ', 'government', 'subsidy', 'ಸಹಾಯಧನ', 'ಸಬ್ಸಿಡಿ'])) {
    const list = govSchemes.map((s) => `• ${s.name}: ${s.desc}`).join('\n');
    return {
      text: `ಕೆಲವು ಪ್ರಮುಖ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು:\n${list}\n\nಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಮತ್ತು ಅರ್ಹತೆ ಪರೀಕ್ಷೆಗೆ serviceplus.gov.in ಅಥವಾ ಸ್ಥಳೀಯ ಗ್ರಾಮ ಪಂಚಾಯತಿ ಭೇಟಿ ಮಾಡಿ.`,
      type: 'scheme',
    };
  }

  /* ---- Farming ---- */
  if (matchAny(q, ['ಬೆಳೆ', 'ರೈತ', 'ಕೃಷಿ', 'farm', 'crop', 'agriculture', 'ಮಳೆ', 'ನೀರಾವರಿ', 'ರಸಗೊಬ್ಬರ'])) {
    const tip = farmingTips[Math.floor(Math.random() * farmingTips.length)];
    return {
      text: `ಕೃಷಿ ಮಾಹಿತಿ (ಮಾದರಿ):\n${tip}\n\nಹೆಚ್ಚಿನ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಕೃಷಿ ಸಹಾಯ ವಾಹಿನಿ 155333 ಅಥವಾ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿ ಸಂಪರ್ಕಿಸಿ.`,
      type: 'farm',
    };
  }

  /* ---- Greetings ---- */
  if (matchAny(q, ['ನಮಸ್ಕಾರ', 'hello', 'hi', 'ಹಲೋ', 'ವಂದನೆ', 'ಸ್ವಾಗತ'])) {
    return {
      text: 'ನಮಸ್ಕಾರ! ನಾನು ನನ್ನ ಸಹಾಯ. ನಿಮಗೆ ವಿದ್ಯುತ್ ಬಿಲ್, ಸರ್ಕಾರಿ ಯೋಜನೆ, ಆರೋಗ್ಯ ಅಥವಾ ಕೃಷಿ ಬಗ್ಗೆ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಕೇಳಿ!',
      type: 'greeting',
    };
  }

  /* ---- Thank you ---- */
  if (matchAny(q, ['ಧನ್ಯವಾದ', 'thanks', 'thank you', 'ಶುಕ್ರಿಯ'])) {
    return {
      text: 'ನಿಮಗೆ ಸ್ವಾಗತ! ಇನ್ನು ಏನಾದರೂ ಪ್ರಶ್ನೆ ಇದ್ದರೆ ಕೇಳಿ.',
      type: 'thanks',
    };
  }

  /* ---- Follow-ups (context from last bill answer) ---- */
  if (matchAny(q, ['ಇನ್ನಷ್ಟು', 'ಮತ್ತೆ ಹೇಳಿ', 'ವಿವರಿಸಿ', 'explain more', 'more details'])) {
    return {
      text: `ಮಾದರಿ ವಿದ್ಯುತ್ ಬಿಲ್ ವಿವರ:\n• ಒಟ್ಟು: ₹${demoBill.totalAmount}\n• ಹಿಂದಿನ ಬಾಕಿ: ₹${demoBill.previousBalance}\n• ಪ್ರಸ್ತುತ ಶುಲ್ಕ: ₹${demoBill.currentCharges}\n• ಕೊನೆ ದಿನಾಂಕ: ${demoBill.dueDate}\n\nಇದು ಮಾದರಿ ಮಾಹಿತಿ ಮಾತ್ರ.`,
      type: 'billDetail',
      showCard: true,
    };
  }

  /* ---- Fallback ---- */
  return {
    text: 'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲಿಲ್ಲ. ದಯವಿಟ್ಟು ವಿದ್ಯುತ್ ಬಿಲ್, ಆಸ್ಪತ್ರೆ, ಸರ್ಕಾರಿ ಯೋಜನೆ ಅಥವಾ ಕೃಷಿ ಬಗ್ಗೆ ಮಾತನಾಡಿ.',
    type: 'fallback',
  };
}

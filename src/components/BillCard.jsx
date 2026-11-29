// src/components/BillCard.jsx
import { demoBill } from '../data/demoData.js';

export function BillCard() {
  return (
    <div className="bill-card">
      <div className="bill-card-header">
        <span>⚡ ವಿದ್ಯುತ್ ಬಿಲ್ ವಿವರ</span>
        <span className="bill-sample-badge">SAMPLE DATA</span>
      </div>
      <div className="bill-card-body">
        <div className="bill-row">
          <span>ಬಳಕೆದಾರ</span>
          <strong>{demoBill.consumerName}</strong>
        </div>
        <div className="bill-row">
          <span>ಬಿಲ್ ತಿಂಗಳು</span>
          <strong>{demoBill.billMonth}</strong>
        </div>
        <div className="bill-row">
          <span>ಹಿಂದಿನ ಬಾಕಿ</span>
          <strong>₹{demoBill.previousBalance}</strong>
        </div>
        <div className="bill-row">
          <span>ಪ್ರಸ್ತುತ ಶುಲ್ಕ</span>
          <strong>₹{demoBill.currentCharges}</strong>
        </div>
        <div className="bill-row total">
          <span>ಒಟ್ಟು ಮೊತ್ತ</span>
          <strong>₹{demoBill.totalAmount}</strong>
        </div>
        <div className="bill-row">
          <span>ಕೊನೆಯ ದಿನಾಂಕ</span>
          <strong style={{ color: '#dc2626' }}>{demoBill.dueDate}</strong>
        </div>
        <p className="bill-disclaimer">
          ⚠️ ಇದು ಮಾದರಿ ಮಾಹಿತಿ ಮಾತ್ರ. ನಿಜವಾದ ಬಿಲ್ ಅಲ್ಲ. ನಿಜವಾದ ಬಿಲ್ ಮಾಹಿತಿಗೆ ನಿಮ್ಮ ವಿದ್ಯುತ್ ಸಂಸ್ಥೆ ವೆಬ್‌ಸೈಟ್ ಭೇಟಿ ಮಾಡಿ.
        </p>
      </div>
    </div>
  );
}

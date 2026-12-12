import FeedbackMenu from './FeedbackMenu.jsx';
import VisitCounter from './VisitCounter.jsx';
import StudioCredit from './StudioCredit.jsx';
import { APP_VERSION } from '../lib/feedback.js';

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <p className="footer-privacy">
          Stories, settings and your child's name stay in this browser. A story request is sent only after a grown-up approves
          it, and only to the AI provider you chose with your own key. The only other outside request is one anonymous visit
          count.
        </p>
        <div className="footer-row">
          <FeedbackMenu version={APP_VERSION} />
          <p className="app-version">Moonpage v{APP_VERSION}</p>
          <VisitCounter />
        </div>
        <StudioCredit />
      </div>
    </footer>
  );
}

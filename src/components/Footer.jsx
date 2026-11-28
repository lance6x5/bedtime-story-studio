import FeedbackMenu from './FeedbackMenu.jsx';
import VisitCounter from './VisitCounter.jsx';
import StudioCredit from './StudioCredit.jsx';
import { APP_VERSION } from '../lib/feedback.js';

export default function Footer() {
  return (
    <footer className="app-footer">
      <FeedbackMenu version={APP_VERSION} />
      <p className="small">
        Stories, settings and your child's name stay in this browser. A story request is sent only after a grown-up approves
        it, and only to the AI provider you chose with your own key. The only other outside request is one anonymous visit
        count.
      </p>
      <p className="app-version small">Moonpage v{APP_VERSION}</p>
      <VisitCounter />
      <StudioCredit />
    </footer>
  );
}

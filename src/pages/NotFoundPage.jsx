/**
 * @module pages/NotFoundPage
 * Shown for unknown routes, lessons or challenges.
 */
import Button from '../components/ui/Button.jsx';

/**
 * @returns {JSX.Element}
 */
export default function NotFoundPage() {
  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Page not found</h1>
        <p className="page-lead">That page does not exist. No event handler is registered for it.</p>
      </header>
      <Button variant="primary" to="/">Go to the home page</Button>
    </div>
  );
}

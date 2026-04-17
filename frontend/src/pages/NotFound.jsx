import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="notfound-shell">
      <div className="notfound-panel">
        <p className="notfound-code">404</p>
        <div className="notfound-eyebrow">Lost your place</div>
        <div>
          <h1 className="notfound-title">Page not found</h1>
          <p className="notfound-body">The page you are looking for is not available right now. Head back to the dashboard to keep exploring the platform.</p>
        </div>
        <Link to="/dashboard" className="ui-button">
          <Film size={20} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;

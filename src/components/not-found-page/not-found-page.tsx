import { Link } from 'react-router-dom';
import { NOT_FOUND_STATUS_CODE } from '../../constants';
import './not-found-page.css';

function NotFoundPage() {
  return (
    <div className="page page--gray not-found-page">
      <main>
        <h1>{NOT_FOUND_STATUS_CODE} Not Found</h1>
        <Link to="/">Вернуться на главную</Link>
      </main>
    </div>
  );
}

export default NotFoundPage;

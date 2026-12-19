import { useNavigate } from 'react-router-dom';
import spotEmpty from '../../assets/spot-empty.svg';
import heroStudent from '../../assets/hero-student.svg';
import Button from './Button';

export default function ErrorPage({ code = 404, title, message }) {
  const navigate = useNavigate();
  const is403 = code === 403;

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 fg-page">
      <div className="nb-card max-w-md w-full text-center space-y-4 p-8">
        <img
          src={is403 ? spotEmpty : heroStudent}
          alt={is403 ? 'Access restricted' : 'Road not found'}
          className="mx-auto h-28 w-36 object-contain fg-float"
        />
        <p className="font-mono text-4xl font-extrabold text-primary">{code}</p>
        <h1 className="font-display text-2xl font-extrabold">
          {title || (is403 ? 'Access Denied' : 'Page Not Found')}
        </h1>
        <p className="text-sm font-medium text-ink/65">
          {message ||
            (is403
              ? 'Your current role does not have permission to open this view.'
              : 'The road you took does not exist on this map.')}
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Go Back
          </Button>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            Home Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}

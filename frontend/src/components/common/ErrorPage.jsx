import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Compass } from 'lucide-react';
import Button from './Button';

export default function ErrorPage({ code = 404, title, message }) {
  const navigate = useNavigate();
  const is403 = code === 403;

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="nb-card max-w-md w-full text-center space-y-4">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-md border-[3px] border-ink shadow-[4px_4px_0_0_#000] ${
            is403 ? 'bg-danger text-white' : 'bg-primary text-ink'
          }`}
        >
          {is403 ? <ShieldAlert className="h-8 w-8" /> : <Compass className="h-8 w-8" />}
        </div>
        <p className="font-mono text-4xl font-extrabold">{code}</p>
        <h1 className="font-display text-2xl font-extrabold">
          {title || (is403 ? 'Access Denied' : 'Page Not Found')}
        </h1>
        <p className="text-sm font-medium text-ink/75">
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

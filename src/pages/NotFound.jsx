import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-luxe max-w-md py-28 text-center">
      <p className="font-serif text-8xl text-gold-soft">404</p>
      <h1 className="mt-2">Page not found</h1>
      <p className="mt-3 text-sm text-slate-500">The page you are looking for has moved or no longer exists.</p>
      <Link to="/" className="btn-primary mt-8">Back to the store</Link>
    </div>
  );
}

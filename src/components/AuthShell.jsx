import { STORE_NAME } from '../lib/env';
import { img } from '../lib/images';
import { Snow } from './Decor';

// Split-screen shell shared by Login and Signup
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[calc(100vh-7rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-pine lg:block">
        <img src={img('hero-1')} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20" />
        <Snow count={30} />
        <div className="absolute bottom-12 left-12 text-white">
          <p className="text-6xl font-semibold tracking-tight">{STORE_NAME}</p>
          <p className="mt-3 text-sm text-white/85">Merry Christmas &amp; a very happy new year.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-14">
        <div className="rise w-full max-w-sm">
          <h1 className="text-center">{title}</h1>
          <p className="mb-9 mt-2 text-center text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

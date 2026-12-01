import { useEffect, useRef, useState } from 'react';

/** Fades/slides children in the first time they scroll into view. */
export default function Reveal({ children, delay = 0, zoom = false, as: Tag = 'div', className = '', ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(() => typeof window !== 'undefined' && !('IntersectionObserver' in window));

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  return (
    <Tag ref={ref} style={{ '--d': `${delay}ms` }} className={`${zoom ? 'reveal-zoom' : 'reveal'} ${seen ? 'in' : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

import React, { useEffect, useRef } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'h2' | 'h3' | 'p' | 'article';
}

/**
 * Crisp editorial reveal triggered once as the user drags/scrolls into view.
 * Uses GPU-composited translate3d + opacity with zero layout thrash.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  className = '',
  as = 'div',
}) => {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transitionDelay = `${delay}ms`;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('is-revealed');
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  const Tag = as;
  return (
    <Tag ref={ref as never} className={`sr-reveal ${className}`}>
      {children}
    </Tag>
  );
};

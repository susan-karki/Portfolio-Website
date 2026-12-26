if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.intersectionRatio >= 0.1) e.target.classList.add('on');
    else if (!e.isIntersecting) e.target.classList.remove('on');
  }), { threshold: [0, 0.1] });

  const seen = new WeakSet<Element>();
  const scan = () => document.querySelectorAll('.rv').forEach(el => {
    if (!seen.has(el)) { seen.add(el); io.observe(el); }
  });

  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
}
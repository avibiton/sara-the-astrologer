'use client';

import { useEffect } from 'react';

export default function InstagramProfileEmbed() {
  useEffect(() => {
    if (document.querySelector('script[src="https://elfsightcdn.com/platform.js"]')) return;
    const script = document.createElement('script');
    script.src = 'https://elfsightcdn.com/platform.js';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <div className="elfsight-app-380012c8-23f0-4112-a7fd-a9080c20c3ae" data-elfsight-app-lazy />
  );
}

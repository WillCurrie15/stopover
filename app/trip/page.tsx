'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TripPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/plan');
  }, [router]);

  return (
    <div style={{ background: '#0a1826', color: '#dbe7ee', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', fontWeight: 700, letterSpacing: '.12em', color: '#6f8593', marginBottom: '8px' }}>REDIRECTING</div>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '28px', fontWeight: 700, textTransform: 'uppercase', color: '#dbe7ee' }}>Loading trip&hellip;</div>
      </div>
    </div>
  );
}

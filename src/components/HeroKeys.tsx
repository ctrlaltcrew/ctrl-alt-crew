import { Component, lazy, ReactNode, Suspense, useState } from 'react';

const Keycaps = lazy(() => import('./3D/Keycaps'));

const fallback = (
  <div className="flex h-full items-center justify-center gap-3" aria-hidden="true">
    {['CTRL', 'ALT', 'CREW'].map((k) => (
      <div key={k} className="flex h-20 w-20 items-center justify-center rounded-xl border border-border bg-card font-mono font-bold shadow-lg md:h-28 md:w-28">{k}</div>
    ))}
  </div>
);

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? fallback : this.props.children; }
}

export default function HeroKeys() {
  const [use3D] = useState(() =>
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    (navigator.hardwareConcurrency ?? 4) >= 4 &&
    !!document.createElement('canvas').getContext('webgl2'));
  return (
    <div className="h-52 w-full max-w-3xl md:h-72">
      {use3D ? <Safe><Suspense fallback={fallback}><Keycaps /></Suspense></Safe> : fallback}
    </div>
  );
}

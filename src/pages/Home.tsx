import { Component, lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './Home.css';

const Keys = lazy(() => import('@/components/3D/Keys'));

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const chapters = [
  { title: ['Ctrl. Alt.', 'Crew.'], text: 'We reboot old ideas into AI-powered software.' },
  { title: ['AI that', 'does work.'], text: 'Machine learning, chatbots and search over your own documents.' },
  { title: ['Sites that', 'ship.'], text: 'Web applications built to be fast on any screen.' },
  { title: ['Busywork,', 'looped.'], text: 'Automation and integrations that take repetitive tasks off your team.' },
  { title: ['Your turn.', 'Hit enter.'], text: 'Tell us what you want built.' },
];

const tape = 'AI and data science / web development / mobile apps / chatbots / automation / '.repeat(3);

const Home = () => {
  const [active, setActive] = useState(0);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const chapter = useRef(0);
  const track = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = track.current!;
      const p = Math.min(1, Math.max(0, scrollY / (el.offsetHeight - innerHeight)));
      chapter.current = Math.round(p * (chapters.length - 1));
      setActive(chapter.current);
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  const c = chapters[active];
  return (
    <div className="motion-home dark">
      <Navigation />
      <main>
        <section ref={track} style={{ height: `${chapters.length * 100}vh` }}>
          <div className="sticky top-0 h-screen overflow-hidden">
            <div className="absolute inset-0" aria-hidden="true">
              <Safe><Suspense fallback={null}><Keys chapter={chapter} still={still} /></Suspense></Safe>
            </div>
            <div className="container pointer-events-none relative mx-auto flex h-full items-end px-4 pb-14 md:items-center md:pb-0">
              <div key={active} className="pointer-events-auto max-w-xl">
                <h1 className="text-6xl md:text-7xl xl:text-8xl">
                  {c.title.map((l) => <span className="line" key={l}><span>{l}</span></span>)}
                </h1>
                <p className="mt-6 max-w-sm text-lg">{c.text}</p>
                <Link to="/contact" className="mt-8 inline-block rounded-md bg-[#F4F1E8] px-7 py-4 font-bold text-[#0C0D12] shadow-[0_6px_0_#0C0D12] transition active:translate-y-1.5 active:shadow-none">
                  Start a project
                </Link>
              </div>
            </div>
          </div>
        </section>
        <div className="tape py-4 text-4xl font-extrabold md:text-6xl" aria-hidden="true"><div>{tape}</div><div>{tape}</div></div>
        <section className="container mx-auto px-4 py-28">
          <h2 className="text-6xl md:text-8xl">See what<br />we build.</h2>
          <div className="mt-10 flex flex-wrap gap-8 text-xl font-bold underline underline-offset-8">
            <Link to="/portfolio">Our work</Link>
            <Link to="/services">All services</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Home;

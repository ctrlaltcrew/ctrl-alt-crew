import { Component, lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './Home.css';

const Room = lazy(() => import('@/components/3D/Room'));

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const chapters = [
  { title: 'Old ideas, rebooted into', key: 'impact.', text: 'A software house building AI, web, mobile and automation products.' },
  { title: 'AI that does', key: 'real work.', text: 'Machine learning, chatbots and search over your own documents.' },
  { title: 'Screens people', key: 'enjoy.', text: 'Web and mobile applications built to be fast and clear.' },
  { title: 'Busywork,', key: 'on a loop.', text: 'Automation and integrations that take repetitive tasks off your team.' },
  { title: 'Your idea next.', key: 'Press enter.', text: 'Tell us what you want built.' },
];

const Home = () => {
  const [active, setActive] = useState(0);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const chapter = useRef(0);
  const track = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = track.current!;
      const p = Math.min(1, Math.max(0, scrollY / (el.offsetHeight - innerHeight)));
      chapter.current = p * (chapters.length - 1);
      setActive(Math.round(chapter.current));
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
              <Safe><Suspense fallback={null}><Room progress={chapter} still={still} /></Suspense></Safe>
            </div>
            <div className="container pointer-events-none relative mx-auto flex h-full items-end px-4 pb-14 md:items-center md:pb-0">
              <div key={active} className="pointer-events-auto max-w-xl">
                <h1 className="text-5xl md:text-6xl xl:text-7xl">
                  <span className="line"><span>{c.title}</span></span>
                  <span className="line"><strong>{c.key}</strong></span>
                </h1>
                <p className="mt-6 max-w-sm text-lg">{c.text}</p>
                <Link to="/contact" className="mt-8 inline-block rounded-full border border-[#FFC928] px-8 py-4 font-semibold transition-colors hover:bg-[#FFC928] hover:text-[#1C1D20]">
                  Start a project
                </Link>
              </div>
            </div>
            <div className="pointer-events-none absolute bottom-5 right-6 hidden items-center gap-3 text-sm md:flex" aria-hidden="true">
              <span>0{active + 1}</span>
              <span className="h-px w-24 bg-white/20"><span className="block h-px bg-[#FFC928] transition-all duration-500" style={{ width: `${((active + 1) / chapters.length) * 100}%` }} /></span>
              <span>0{chapters.length}</span>
            </div>
            {active === 0 && <p className="pointer-events-none absolute bottom-5 left-6 hidden text-sm text-muted-foreground md:block">Scroll to explore</p>}
          </div>
        </section>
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

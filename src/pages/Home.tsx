import { Component, lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './Home.css';
import { contact } from '@/config/contact';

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

const services = [
  ['AI and data science', 'Models, forecasts and insight from your data.'],
  ['Chatbots and RAG', 'Assistants that answer from your own documents.'],
  ['Web and mobile apps', 'Products that are fast and easy to use.'],
  ['Automation', 'Connected tools that do the repetitive work.'],
];

const steps = [
  ['Discover', 'We learn the problem and agree what success looks like.'],
  ['Design', 'You see screens and flows before we build them.'],
  ['Build', 'We develop in stages so you can follow progress.'],
  ['Support', 'We launch, watch and keep improving.'],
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

  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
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
                <Link to="/contact" className="fx mt-8 rounded-full border border-[#FFC928] px-8 py-4 font-semibold">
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
          <h2 className="reveal mb-14 text-4xl md:text-6xl">What we <strong>build</strong></h2>
          {services.map(([name, text]) => (
            <Link key={name} to="/services" className="reveal row grid gap-2 border-t border-white/15 py-8 md:grid-cols-2 md:items-center">
              <span className="text-2xl font-semibold md:text-4xl">{name}</span>
              <span className="opacity-70">{text}</span>
            </Link>
          ))}
        </section>

        <section className="bg-[#F2F4F1] py-28 text-[#1C1D20]">
          <div className="container mx-auto px-4">
            <h2 className="reveal mb-14 text-4xl md:text-6xl">How a project runs</h2>
            <ol className="grid gap-6 md:grid-cols-4">
              {steps.map(([name, text], i) => (
                <li key={name} className="reveal" style={{ transitionDelay: `${i * 0.1}s` }}>
                  <div className="card h-full rounded-2xl bg-[#1C1D20] p-7 text-[#F2F4F1]">
                  <span className="text-5xl font-bold text-[#FFC928]">{i + 1}</span>
                  <h3 className="mb-2 mt-10 text-2xl font-semibold">{name}</h3>
                  <p className="opacity-70">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="container mx-auto px-4 py-32">
          <div className="reveal">
            <h2 className="text-5xl md:text-7xl">Have an idea?<strong>Let’s build it.</strong></h2>
            <div className="mt-10 flex flex-wrap gap-4 font-semibold">
              <Link to="/contact" className="fx solid rounded-full border border-transparent px-8 py-4">Start a project</Link>
              <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="fx rounded-full border border-white/30 px-8 py-4">WhatsApp us</a>
              <Link to="/portfolio" className="fx rounded-full border border-white/30 px-8 py-4">See our work</Link>
            </div>
            <p className="mt-8 flex flex-wrap gap-x-8 gap-y-2 opacity-70">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <a href={contact.tel}>{contact.phone}</a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Home;

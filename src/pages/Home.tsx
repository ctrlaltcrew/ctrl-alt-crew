import { Component, lazy, ReactNode, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const World = lazy(() => import('@/components/3D/World'));

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const services = [
  { tag: '01 / INTELLIGENCE', title: 'AI & Data Science', text: 'Machine learning, RAG pipelines and chatbots built around your own data.', side: 'md:justify-end' },
  { tag: '02 / PRODUCTS', title: 'Web & Mobile', text: 'Fast, responsive web applications and cross-platform mobile apps.', side: 'md:justify-start' },
  { tag: '03 / FLOW', title: 'Automation', text: 'Workflow automation and integrations that remove repetitive work.', side: 'md:justify-end' },
];

const Home = () => {
  const [use3D] = useState(() =>
    !matchMedia('(prefers-reduced-motion: reduce)').matches && !!document.createElement('canvas').getContext('webgl2'));

  return (
    <div className="dark relative min-h-screen bg-[#05060A] text-foreground">
      {use3D && (
        <div className="fixed inset-0 z-0" aria-hidden="true">
          <Safe><Suspense fallback={null}><World /></Suspense></Safe>
        </div>
      )}
      <Navigation />
      <main className="relative z-10">
        <section className="container mx-auto flex min-h-screen items-end px-4 pb-16 md:items-center md:pb-0">
          <div className="max-w-2xl">
            <p className="mb-4 font-mono text-sm tracking-[0.3em] text-primary">CTRL ALT CREW</p>
            <h1 className="mb-6 text-5xl font-extrabold leading-[0.95] tracking-tight md:text-7xl xl:text-8xl">
              Rebooting old ideas into <span className="bg-gradient-to-r from-[#0055FF] to-[#7FD4FF] bg-clip-text text-transparent">bold AI.</span>
            </h1>
            <p className="mb-8 max-w-lg text-lg text-muted-foreground">A software house building AI, web, mobile and automation products.</p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="rounded-full px-8"><Link to="/contact">Start a project</Link></Button>
              <Button asChild size="lg" variant="outline" className="rounded-full bg-white/5 px-8 backdrop-blur"><Link to="/portfolio">See our work</Link></Button>
            </div>
          </div>
        </section>

        {services.map((s) => (
          <section key={s.title} className={`container mx-auto flex min-h-screen items-end px-4 pb-16 md:items-center md:pb-0 ${s.side}`}>
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-black/50 p-8 shadow-[0_0_60px_-15px_#0055FF] backdrop-blur-xl">
              <p className="mb-3 font-mono text-xs tracking-widest text-primary">{s.tag}</p>
              <h2 className="mb-4 text-4xl font-extrabold tracking-tight">{s.title}</h2>
              <p className="mb-6 text-muted-foreground">{s.text}</p>
              <Link to="/services" className="font-semibold text-primary">Explore services →</Link>
            </div>
          </section>
        ))}

        <section className="container mx-auto flex min-h-screen flex-col items-center justify-end px-4 pb-24 text-center">
          <h2 className="mb-8 text-5xl font-extrabold tracking-tight md:text-8xl">Press enter to build.</h2>
          <Button asChild size="lg" className="rounded-full px-12 py-8 text-xl"><Link to="/contact">Start a project</Link></Button>
        </section>
      </main>
      <div className="relative z-10"><Footer /></div>
    </div>
  );
};

export default Home;

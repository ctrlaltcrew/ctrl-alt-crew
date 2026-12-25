import { Component, lazy, ReactNode, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './Home.css';
import './About.css';

const PowerButton = lazy(() => import('@/components/3D/PowerButton'));

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const story = [
  ['The origin', 'Born from a shared frustration with buggy software and a mutual love for clean code and coffee, Ctrl Alt Crew emerged as the answer to “Why can’t tech be both powerful and fun?”'],
  ['The philosophy', 'We believe the best solutions combine technical excellence with human creativity. We don’t just write code. We craft digital experiences that make users smile and businesses thrive.'],
  ['The future', 'From AI that actually makes sense to chatbots that don’t make you want to throw your laptop out the window, we’re here to prove great software can be both intelligent and intuitive.'],
];
const tones = ['bg-[#2A2B30] text-[#F2F4F1]', 'bg-[#F2F4F1] text-[#1C1D20]', 'bg-[#FFC928] text-[#1C1D20]'];

const values = [
  ['Caffeine-driven', 'Great code requires great coffee. We measure productivity in espresso shots.'],
  ['User-first', 'If your grandma can’t use it, we haven’t done our job right.'],
  ['Creative logic', 'Every bug is just a feature waiting to be properly documented.'],
  ['Collaboration', 'We believe in pair programming, code reviews and shared pizza.'],
];

const facts = [['∞', 'Lines of code', 'And still counting (mostly comments)'], ['404', 'Bugs fixed', 'Error: number too large to display'], ['24/7', 'Stack Overflow monitoring', 'Someone has to watch the watchers']];

const About = () => {
  const [on, setOn] = useState(true);
  const [boots, setBoots] = useState(0);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  const reboot = () => {
    if (!on) return;
    setOn(false);
    setTimeout(() => { setOn(true); setBoots((n) => n + 1); }, 450);
  };

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="motion-home dark">
      <Navigation />
      <main>
        <section className={`container mx-auto grid min-h-screen items-center gap-6 px-4 pt-24 md:grid-cols-2 ${boots ? 'boot' : ''}`} key={boots}>
          <div>
            <h1 className="text-5xl md:text-7xl">Our story starts with<strong>a restart.</strong></h1>
            <p className="mt-6 max-w-md text-lg opacity-80">“Have you tried turning it off and on again?” is both our life philosophy and a valid debugging strategy.</p>
            <button onClick={reboot} className="fx mt-8 rounded-full border border-[#FFC928] px-8 py-4 font-semibold">Reboot</button>
            <p className="mt-4 text-sm opacity-60" aria-live="polite">{boots ? `Rebooted ${boots} ${boots === 1 ? 'time' : 'times'}. Feels better already.` : 'Or press the big button.'}</p>
          </div>
          <div className="h-[22rem] md:h-[34rem]" aria-hidden="true">
            <Safe><Suspense fallback={null}><PowerButton on={on} onPress={reboot} still={still} /></Suspense></Safe>
          </div>
        </section>

        <section className="container mx-auto max-w-4xl px-4 py-24">
          {story.map(([title, text], i) => (
            <article key={title} className={`sticky mb-16 min-h-[20rem] rounded-3xl p-8 shadow-[0_-20px_50px_-20px_#000] md:p-14 ${tones[i]}`} style={{ top: `${6 + i * 2}rem` }}>
              <h2 className="mb-6 text-4xl md:text-5xl">{title}</h2>
              <p className="max-w-2xl text-lg leading-relaxed">{text}</p>
            </article>
          ))}
        </section>

        <section className="container mx-auto px-4 py-24">
          <h2 className="reveal mb-12 text-4xl md:text-6xl">What we <strong>value</strong></h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(([name, text], i) => (
              <button key={name} className="flip reveal" aria-pressed={flipped === i} onClick={() => setFlipped(flipped === i ? null : i)}>
                <span>
                  <span className="face border border-white/15 bg-[#232428] text-2xl font-semibold">{name}</span>
                  <span className="face back font-semibold">{text}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="container mx-auto grid gap-6 px-4 py-20 md:grid-cols-3">
          {facts.map(([big, name, text]) => (
            <div key={name} className="reveal">
              <div className="card h-full rounded-2xl bg-[#F2F4F1] p-8 text-[#1C1D20]">
                <span className="text-7xl font-bold">{big}</span>
                <h3 className="mt-6 text-xl font-semibold">{name}</h3>
                <p className="opacity-70">{text}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="reveal container mx-auto px-4 py-28 text-center">
          <h2 className="text-5xl md:text-7xl">Join the<strong>crew?</strong></h2>
          <p className="mt-6 opacity-80">Whether you need our services or want to join our team, we’d love to chat.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4 font-semibold">
            <Link to="/contact" className="fx solid rounded-full border border-transparent px-8 py-4">Let’s talk</Link>
            <Link to="/services" className="fx rounded-full border border-white/30 px-8 py-4">See services</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;

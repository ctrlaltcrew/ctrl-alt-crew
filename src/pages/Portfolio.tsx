import { PointerEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './Home.css';
import './Portfolio.css';

const projects = [
    {
      title: "SmartChat AI",
      description: "RAG-powered chatbot that actually understands context (shocking, we know)",
      category: "AI & Chatbots",
      technologies: ["Python", "LangChain", "OpenAI", "Vector DB"],
      features: [
        "Multi-document knowledge base",
        "Real-time learning capabilities", 
        "Multi-language support"
      ],
    },
    {
      title: "PredictaFlow",
      description: "ML pipeline that predicts user behavior better than a fortune teller",
      category: "Data Science",
      technologies: ["TensorFlow", "Airflow", "PostgreSQL", "Docker"],
      features: [
        "Real-time data processing",
        "Automated model retraining",
        "A/B testing integration"
      ],
    },
    {
      title: "EcoTrack Mobile",
      description: "Carbon footprint tracker that makes saving the planet addictive",
      category: "Mobile App",
      technologies: ["React Native", "Node.js", "Firebase", "Chart.js"],
      features: [
        "Gamified tracking system",
        "Social challenges",
        "AI recommendations"
      ],
    },
    {
      title: "AutoCode Gen",
      description: "AI that writes code while you drink coffee (the dream is real)",
      category: "Automation",
      technologies: ["GPT-4", "AST Parsing", "Git", "VS Code Extension"],
      features: [
        "Natural language to code",
        "Auto-documentation",
        "Code review suggestions"
      ],
    }
  ];

const tools = ['Python', 'React', 'Node.js', 'TypeScript', 'TensorFlow', 'Docker', 'AWS', 'PostgreSQL', 'MongoDB', 'Redis', 'Kubernetes', 'OpenAI'];

// Drawn artwork for each project: [left, top, width, height, colour] in percent.
type Block = [number, number, number, number, string];
const Y = '#FFC928', W = '#F2F4F1', K = '#1C1D20', G = '#44464E';
const arts: { bg: string; blocks: Block[] }[] = [
  { bg: Y, blocks: [[8, 12, 52, 16, K], [40, 34, 52, 18, W], [8, 58, 44, 14, K], [8, 80, 84, 10, W]] },
  { bg: '#2A2B30', blocks: [[10, 55, 12, 35, G], [27, 40, 12, 50, W], [44, 62, 12, 28, G], [61, 25, 12, 65, Y], [78, 12, 12, 78, W], [10, 10, 40, 12, Y]] },
  { bg: W, blocks: [[31, 6, 38, 88, K], [36, 14, 28, 28, Y], [36, 48, 28, 12, G], [36, 64, 28, 12, G], [8, 30, 18, 20, Y], [74, 55, 18, 20, K]] },
  { bg: K, blocks: [[8, 12, 30, 8, Y], [16, 28, 52, 8, W], [24, 44, 40, 8, G], [24, 60, 60, 8, W], [8, 76, 22, 8, Y], [70, 12, 22, 22, G]] },
];

const Art = ({ i }: { i: number }) => (
  <div className="art" style={{ background: arts[i].bg }} aria-hidden="true">
    {arts[i].blocks.map(([left, top, width, height, background], n) => (
      <i key={n} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, background, boxShadow: '0 14px 24px -12px rgb(0 0 0 / .55)' }} />
    ))}
  </div>
);

// The card leans toward the pointer.
const tilt = (e: PointerEvent<HTMLDivElement>) => {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 24}deg`);
  e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 18}deg`);
};
const level = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

const Portfolio = () => {
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const n = projects.length;
  const front = ((turn % n) + n) % n;

  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setTurn((t) => t + 1), 3500);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="motion-home dark overflow-x-clip">
      <Navigation />
      <main>
        <section className="px-4 pb-16 pt-32 text-center" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <h1 className="text-5xl md:text-7xl">Ideas we’ve<strong>put to work.</strong></h1>
          <div className="ring-wrap"
            onPointerDown={(e) => { startX.current = e.clientX; }}
            onPointerUp={(e) => { const dx = e.clientX - (startX.current ?? e.clientX); if (Math.abs(dx) > 40) setTurn((t) => t + (dx < 0 ? 1 : -1)); }}>
            <div className="ring" style={{ transform: `translateZ(calc(clamp(14rem, 36vw, 28rem) * -.75)) rotateY(${turn * -90}deg)` }}>
              {projects.map((p, i) => (
                <div key={p.title} className="slide" data-front={front === i} style={{ transform: `rotateY(${i * 90}deg) translateZ(calc(clamp(14rem, 36vw, 28rem) * .75))` }}>
                  <Art i={i} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-center gap-5">
            <button className="fx h-12 w-12 rounded-full border border-white/30" onClick={() => setTurn((t) => t - 1)} aria-label="Previous project">←</button>
            <a href={`#project-${front}`} className="w-52 text-xl font-semibold" aria-live="polite">{projects[front].title}</a>
            <button className="fx h-12 w-12 rounded-full border border-white/30" onClick={() => setTurn((t) => t + 1)} aria-label="Next project">→</button>
          </div>
          <p className="mt-4 text-sm opacity-50">Drag to spin. Artwork is illustrative.</p>
        </section>

        {projects.map((p, i) => (
          <section key={p.title} id={`project-${i}`} className="container mx-auto grid scroll-mt-24 items-center gap-12 px-4 py-24 md:grid-cols-2">
            <div className={`reveal ${i % 2 ? 'md:order-2' : ''}`}>
              <div className="tilt"><div onPointerMove={tilt} onPointerLeave={level}><Art i={i} /></div></div>
            </div>
            <div className="reveal">
              <p className="font-semibold text-primary">{p.category}</p>
              <h2 className="mt-2 text-4xl md:text-6xl">{p.title}</h2>
              <p className="mt-5 text-lg opacity-80">{p.description}</p>
              <ul className="mt-6">
                {p.features.map((f) => <li key={f} className="border-t border-white/10 py-3 transition-all hover:pl-3 hover:text-[#FFC928]">{f}</li>)}
              </ul>
              <ul className="mt-5 flex flex-wrap gap-2 text-sm" aria-label="Tech stack">
                {p.technologies.map((t) => <li key={t} className="rounded-md bg-white/10 px-3 py-1.5">{t}</li>)}
              </ul>
              <Link to="/contact" className="fx mt-8 rounded-full border border-[#FFC928] px-7 py-3.5 font-semibold">Build something like this</Link>
            </div>
          </section>
        ))}

        <section className="overflow-hidden py-20" aria-label="Tools we use">
          <h2 className="mb-10 text-center text-4xl md:text-6xl">Our <strong>arsenal</strong></h2>
          {[tools.slice(0, 6), tools.slice(6)].map((row, r) => (
            <div key={r} className={`marquee mb-4 ${r ? 'back' : ''}`}>
              {[...row, ...row, ...row, ...row].map((t, i) => <span key={i} aria-hidden={i >= 6} className="mr-4 whitespace-nowrap rounded-full border border-white/20 px-8 py-4 text-xl font-semibold">{t}</span>)}
            </div>
          ))}
        </section>

        <section className="reveal container mx-auto px-4 py-28 text-center">
          <h2 className="text-5xl md:text-7xl">Ready to<strong>build?</strong></h2>
          <Link to="/contact" className="fx solid mt-10 rounded-full border border-transparent px-9 py-4 font-semibold">Start your project</Link>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Portfolio;

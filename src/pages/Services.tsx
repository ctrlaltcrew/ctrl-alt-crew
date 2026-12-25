import { Component, lazy, ReactNode, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './Home.css';

const ServiceModel = lazy(() => import('@/components/3D/ServiceModel'));

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const services = [
    {
      id: "ai-ml",
      title: "AI & Data Science Solutions",
      description: "Machine learning models that actually learn (unlike some interns we've met)",
      features: [
        "Custom ML Model Development",
        "Data Pipeline Architecture", 
        "Predictive Analytics",
        "Neural Network Training",
        "Model Optimization & Deployment"
      ],
      techStack: ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas"]
    },
    {
      id: "chatbot",
      title: "RAG Pipelines & Chatbots",
      description: "Conversational AI so smart, they'll probably ask for vacation days",
      features: [
        "Retrieval-Augmented Generation",
        "Custom Chatbot Development",
        "Knowledge Base Integration",
        "Multi-channel Deployment",
        "Continuous Learning Systems"
      ],
      techStack: ["OpenAI", "LangChain", "Vector DBs", "FastAPI", "React"]
    },
    {
      id: "web-dev",
      title: "Web Development",
      description: "Websites that work on everything except Internet Explorer (we have standards)",
      features: [
        "Full-Stack Applications",
        "Responsive Design",
        "Performance Optimization",
        "API Development",
        "Cloud Deployment"
      ],
      techStack: ["React", "Node.js", "TypeScript", "Tailwind", "PostgreSQL"]
    },
    {
      id: "mobile-app",
      title: "Mobile Applications",
      description: "Apps so intuitive, even your parents won't need tech support",
      features: [
        "Cross-Platform Development",
        "Native Performance",
        "Offline Capabilities",
        "Push Notifications",
        "App Store Optimization"
      ],
      techStack: ["React Native", "Flutter", "Swift", "Kotlin", "Firebase"]
    },
    {
      id: "data-engineering",
      title: "Data Engineering",
      description: "Turning your data chaos into organized digital zen",
      features: [
        "ETL Pipeline Development",
        "Data Warehouse Design",
        "Real-time Processing",
        "Data Quality Assurance",
        "Analytics Infrastructure"
      ],
      techStack: ["Apache Airflow", "Spark", "Kafka", "dbt", "Snowflake"]
    },
    {
      id: "automation",
      title: "Automation & Integration",
      description: "Because repetitive tasks are for robots (literal ones)",
      features: [
        "Workflow Automation",
        "API Integrations",
        "Process Optimization",
        "Legacy System Modernization",
        "CI/CD Implementation"
      ],
      techStack: ["Zapier", "Docker", "Kubernetes", "GitHub Actions", "AWS"]
    }
  ];

const steps = [
  ['Discovery', 'We analyze your business needs and map out a clear roadmap.'],
  ['Planning', 'Blueprints and technical specifications that scale.'],
  ['Development', 'Clean code, solid architecture and rapid iterations.'],
  ['Launch', 'Smooth deployment, monitoring and continuous improvement.'],
];

const Services = () => {
  const [active, setActive] = useState(0);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const current = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
    }), { rootMargin: '-60% 0px -35% 0px' });
    const reveal = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll('[data-index]').forEach((el) => current.observe(el));
    document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));
    return () => { current.disconnect(); reveal.disconnect(); };
  }, []);

  const jump = (i: number) => document.getElementById(services[i].id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });

  return (
    <div className="motion-home dark">
      <Navigation />
      <main>
        <header className="container mx-auto px-4 pb-10 pt-36">
          <h1 className="text-5xl md:text-7xl">What can we<strong>build for you?</strong></h1>
          <p className="mt-6 max-w-xl text-lg opacity-80">From “Hello World” to “Holy World, that’s amazing!” Pick a service or keep scrolling.</p>
          <nav className="mt-8 flex flex-wrap gap-3" aria-label="Services">
            {services.map((s, i) => (
              <button key={s.id} onClick={() => jump(i)} aria-current={active === i} className="fx rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold aria-[current=true]:border-[#FFC928] aria-[current=true]:text-[#FFC928] hover:!text-[#1C1D20]">{s.title}</button>
            ))}
          </nav>
        </header>

        {/* overflow must stay visible here, or the 3D panel stops sticking */}
        <section className="container mx-auto px-4 md:grid md:grid-cols-2 md:gap-10">
          <div className="sticky top-16 z-10 h-[34vh] bg-[#1C1D20] md:order-2 md:top-0 md:h-screen md:bg-transparent" aria-hidden="true">
            <Safe><Suspense fallback={null}><ServiceModel active={active} still={still} /></Suspense></Safe>
          </div>
          <div>
            {services.map((s, i) => (
              <article key={s.id} id={s.id} data-index={i} className="flex min-h-[85vh] flex-col justify-center py-12">
                <h2 className="text-3xl md:text-5xl">{s.title}</h2>
                <p className="mt-4 text-lg opacity-80">{s.description}</p>
                <ul className="mt-8">
                  {s.features.map((f) => <li key={f} className="border-t border-white/10 py-3 transition-all hover:pl-3 hover:text-[#FFC928]">{f}</li>)}
                </ul>
                <ul className="mt-6 flex flex-wrap gap-2 text-sm" aria-label="Tech stack">
                  {s.techStack.map((t) => <li key={t} className="rounded-md bg-white/10 px-3 py-1.5 transition-transform hover:-translate-y-1">{t}</li>)}
                </ul>
                <div className="mt-8">
                  <Link to={`/contact?service=${s.id}`} className="fx rounded-full border border-[#FFC928] px-7 py-3.5 font-semibold">Ask about this</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[#F2F4F1] py-28 text-[#1C1D20]">
          <div className="container mx-auto px-4">
            <h2 className="reveal mb-4 text-4xl md:text-6xl">Our process</h2>
            <p className="reveal mb-14 opacity-70">Like debugging, but with more coffee and fewer tears.</p>
            <ol className="grid gap-6 md:grid-cols-4">
              {steps.map(([name, text], i) => (
                <li key={name} className="reveal" style={{ transitionDelay: `${i * 0.1}s` }}>
                  <div className="card h-full rounded-2xl bg-[#1C1D20] p-7 text-[#F2F4F1]">
                    <span className="text-5xl font-bold text-[#FFC928]">{i + 1}</span>
                    <h3 className="mb-2 mt-10 text-xl font-semibold">{name}</h3>
                    <p className="opacity-70">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="reveal container mx-auto px-4 py-28 text-center">
          <h2 className="text-5xl md:text-7xl">Ready to<strong>start?</strong></h2>
          <p className="mt-6 opacity-80">Let’s turn your “wouldn’t it be cool if…” into “wow, you actually built that!”</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4 font-semibold">
            <Link to="/contact" className="fx solid rounded-full border border-transparent px-8 py-4">Start a project</Link>
            <Link to="/portfolio" className="fx rounded-full border border-white/30 px-8 py-4">See our work</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Services;

import { contact } from '@/config/contact';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { handleError, USER_ERRORS } from '@/lib/errorHandler';
import './Home.css';
import './Contact.css';

const serviceOptions = [['ai-ml', 'AI and machine learning'], ['web-dev', 'Web development'], ['mobile-app', 'Mobile apps'], ['chatbot', 'Chatbots and RAG'], ['data-engineering', 'Data engineering'], ['automation', 'Automation'], ['consulting', 'Consulting'], ['not-sure', 'Not sure yet']];
const budgets = [['under-10k', 'Under $10,000'], ['10k-25k', '$10,000 to $25,000'], ['25k-50k', '$25,000 to $50,000'], ['50k-100k', '$50,000 to $100,000'], ['100k-plus', '$100,000+'], ['discuss', 'Let’s discuss']];
const timelines = [['asap', 'As soon as possible'], ['1-month', 'Within 1 month'], ['2-3-months', '2 to 3 months'], ['3-6-months', '3 to 6 months'], ['6-plus-months', '6+ months'], ['flexible', 'Flexible']];
const faqs = [
  ['How long does a project take?', 'Anywhere from “we can fix that in an hour” to “this will take 6 months of careful engineering.” We’ll give you a realistic timeline after understanding your needs.'],
  ['Do you work with startups?', 'Absolutely. We love working with early-stage companies. We offer flexible pricing and can even consider equity partnerships for the right projects.'],
  ['What if we don’t know what we need?', 'Perfect. Half our job is helping you figure out what you actually need. We offer free consultation calls to explore your options.'],
  ['Can you work with our existing team?', 'Yes. We’re great at integrating with existing teams, providing mentorship and leaving your developers better than we found them.'],
];

const Contact = () => {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [trap, setTrap] = useState('');
  const [step, setStep] = useState(0);
  const [params] = useSearchParams();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    service: params.get('service') ?? '',
    budget: '',
    message: '',
    timeline: ''
  });

  // State for Schedule Call popup
  const [open, setOpen] = useState(false);
  const [callForm, setCallForm] = useState({ name: '', time: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Only bots fill the hidden field.
    if (trap) { setSent(true); return; }
    setLoading(true);

    try {
      const { error } = await supabase
        .from('service_requests')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            company: formData.company || null,
            service: formData.service,
            budget: formData.budget,
            timeline: formData.timeline,
            message: formData.message,
            status: 'pending'
          }
        ]);

      if (error) {
        console.error("Service request insert error:", error);
        throw error;
      }

      setSent(true);
      setStep(0);

      setFormData({
        name: '',
        email: '',
        company: '',
        service: '',
        budget: '',
        message: '',
        timeline: ''
      });
    } catch (error) {
      handleError(error, USER_ERRORS.SAVE_FAILED);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleWhatsAppCall = () => {
    const number = contact.whatsapp.split('/').pop();
    const text = `Hi, I am ${callForm.name || "a guest"} and I'd like to schedule a call at ${callForm.time || "a suitable time"}.`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank");
    setOpen(false);
    setCallForm({ name: '', time: '' });
  };

  const handleCoffeeChat = () => {
    const number = contact.whatsapp.split('/').pop();
    const text = "Hi! I'd love to have a virtual coffee chat ☕.";
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const steps = ['What are we building?', 'Tell us the story.', 'Where do we reply?'];
  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) setStep(step + 1);
    else handleSubmit(e);
  };
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 28}deg`);
    e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 20}deg`);
  };
  const choices = (field: 'budget' | 'timeline', label: string, options: string[][]) => (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold opacity-70">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([value, name]) => (
          <label key={value} className="chip">
            <input type="radio" name={field} className="sr-only" checked={formData[field] === value} onChange={() => handleInputChange(field, value)} />
            <span>{name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
  const serviceName = serviceOptions.find(([v]) => v === formData.service)?.[1];
  const ticket = [
    ['Project', serviceName],
    ['Budget', budgets.find(([v]) => v === formData.budget)?.[1]],
    ['Timeline', timelines.find(([v]) => v === formData.timeline)?.[1]],
    ['From', formData.name],
  ];

  return (
    <div className="motion-home dark">
      <Navigation />
      <main>
        <section className="container mx-auto grid min-h-screen items-center gap-14 px-4 pb-20 pt-32 lg:grid-cols-[1.35fr_1fr]">
          <div className="stage">
            {sent ? (
              <div className="step" role="status">
                <h1 className="text-5xl md:text-7xl">It’s on<strong>its way.</strong></h1>
                <p className="mt-6 text-lg opacity-80">We’ll get back to you faster than you can say “Hello World”.</p>
                <button className="fx mt-8 rounded-full border border-[#FFC928] px-7 py-3.5 font-semibold" onClick={() => setSent(false)}>Start another</button>
              </div>
            ) : (
              <form onSubmit={next}>
                <div className="mb-8 flex gap-2" role="progressbar" aria-label="Form progress" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
                  {steps.map((t, i) => <span key={t} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full bg-[#FFC928] transition-all duration-500" style={{ width: i <= step ? '100%' : 0 }} /></span>)}
                </div>
                <div key={step} className="step space-y-8">
                  <h1 className="text-4xl md:text-6xl">{steps[step]}</h1>
                  {step === 0 && (
                    <fieldset className="tiles grid grid-cols-2 gap-4 md:grid-cols-4">
                      <legend className="sr-only">Service</legend>
                      {serviceOptions.map(([value, name]) => (
                        <label key={value} className="chip">
                          <input type="radio" name="service" required className="sr-only" checked={formData.service === value} onChange={() => handleInputChange('service', value)} />
                          <span>{name}</span>
                        </label>
                      ))}
                    </fieldset>
                  )}
                  {step === 1 && (
                    <>
                      <textarea className="big" rows={3} required autoFocus maxLength={5000} aria-label="Project details" placeholder="I want to build…" value={formData.message} onChange={(e) => handleInputChange('message', e.target.value)} />
                      {choices('budget', 'Budget (optional)', budgets)}
                      {choices('timeline', 'Timeline (optional)', timelines)}
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <input className="big" required autoFocus maxLength={200} autoComplete="name" aria-label="Your name" placeholder="Your name" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} />
                      <input className="big" type="email" required maxLength={200} autoComplete="email" aria-label="Email" placeholder="Email address" value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} />
                      <input className="big" maxLength={200} autoComplete="organization" aria-label="Company (optional)" placeholder="Company (optional)" value={formData.company} onChange={(e) => handleInputChange('company', e.target.value)} />
                    </>
                  )}
                </div>
                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={trap} onChange={(e) => setTrap(e.target.value)} />
                <div className="mt-10 flex items-center gap-4">
                  {step > 0 && <button type="button" className="fx rounded-2xl border border-white/30 px-7 py-5 font-semibold" onClick={() => setStep(step - 1)}>Back</button>}
                  <button type="submit" disabled={loading} className="enter">{loading ? 'Sending…' : step < 2 ? 'Continue' : 'Launch my project'}</button>
                </div>
              </form>
            )}
          </div>

          <div className="stage py-6" aria-hidden="true">
            <div className={sent ? 'launch' : 'float'}>
              <div className="ticket mx-auto max-w-sm p-8" onPointerMove={tilt} onPointerLeave={(e) => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); }}>
                <p className="text-3xl font-bold">Your project ticket</p>
                <dl className="mt-8">
                  {ticket.map(([label, value]) => (
                    <div key={label} className="border-t-2 border-dashed border-[#1C1D20]/20 py-4">
                      <dt className="text-sm opacity-60">{label}</dt>
                      <dd className="truncate text-xl font-bold">{value || '…'}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-24">
          <h2 className="mb-8 text-3xl md:text-5xl">Rather just <strong>talk?</strong></h2>
          <aside className="grid gap-4 md:grid-cols-3">
            {[
              { label: 'WhatsApp', value: contact.phone, href: contact.whatsapp },
              { label: 'Call us', value: contact.phone, href: contact.tel },
              { label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
            ].map((c) => (
              <a key={c.label} href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="block rounded-2xl transition-transform hover:-translate-y-2 focus-visible:-translate-y-2 bg-[#F2F4F1] p-6 text-[#1C1D20]">
                <span className="block text-sm opacity-60">{c.label}</span>
                <span className="mt-1 block break-all text-lg font-bold">{c.value}</span>
              </a>
            ))}
            <div className="flex flex-wrap gap-3 pt-2 font-semibold md:col-span-3">
              <button className="fx rounded-full border border-white/30 px-6 py-3" onClick={() => setOpen(true)}>Schedule a call</button>
              <button className="fx rounded-full border border-white/30 px-6 py-3" onClick={handleCoffeeChat}>Virtual coffee</button>
            </div>
          </aside>
        </section>

        <section className="container mx-auto max-w-3xl px-4 pb-28">
          <h2 className="mb-8 text-4xl md:text-6xl">Good <strong>questions</strong></h2>
          {faqs.map(([q, a]) => (
            <details key={q} className="group border-t border-white/15 py-5">
              <summary className="flex cursor-pointer list-none justify-between gap-4 text-xl font-semibold hover:text-[#FFC928]">{q}<span className="transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary>
              <p className="pt-4 opacity-75">{a}</p>
            </details>
          ))}
        </section>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Schedule a call</DialogTitle></DialogHeader>
          <Label htmlFor="call-name">Your name</Label>
          <Input id="call-name" value={callForm.name} onChange={(e) => setCallForm({ ...callForm, name: e.target.value })} />
          <Label htmlFor="call-time">Preferred time</Label>
          <Input id="call-time" type="datetime-local" value={callForm.time} onChange={(e) => setCallForm({ ...callForm, time: e.target.value })} />
          <button className="enter" onClick={handleWhatsAppCall}>Send via WhatsApp</button>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
};

export default Contact;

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

  const select = (field: 'budget' | 'timeline', label: string, options: string[][]) => (
    <label className="block text-sm font-semibold">{label}
      <select className="field" value={formData[field]} onChange={(e) => handleInputChange(field, e.target.value)}>
        <option value="">Choose one (optional)</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  const text = (field: 'name' | 'email' | 'company', label: string, type = 'text', required = true) => (
    <label className="block text-sm font-semibold">{label}
      <input className="field" type={type} name={field} autoComplete={field === 'company' ? 'organization' : field} required={required} maxLength={200}
        value={formData[field]} onChange={(e) => handleInputChange(field, e.target.value)} />
    </label>
  );

  return (
    <div className="motion-home dark">
      <Navigation />
      <main>
        <header className="container mx-auto grid items-center gap-8 px-4 pb-12 pt-32 md:grid-cols-2">
          <div>
            <h1 className="text-5xl md:text-7xl">Tell us what<strong>you’re building.</strong></h1>
            <p className="mt-6 max-w-md text-lg opacity-80">Let’s turn your “it’s complicated” into “it just works.” We usually reply within 24 hours.</p>
          </div>
          <div className="keys3d" aria-hidden="true"><span>Say</span><span>Hi</span><span>↵</span></div>
        </header>

        <section className="container mx-auto grid gap-8 px-4 pb-24 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-3xl border border-white/10 bg-[#232428] p-6 md:p-10">
            {sent ? (
              <div className="sent flex min-h-[28rem] flex-col items-center justify-center text-center" role="status">
                <h2 className="text-4xl md:text-6xl">Message<strong>received.</strong></h2>
                <p className="mt-5 opacity-80">We’ll get back to you faster than you can say “Hello World”.</p>
                <button className="fx mt-8 rounded-full border border-[#FFC928] px-7 py-3.5 font-semibold" onClick={() => setSent(false)}>Send another</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <fieldset>
                  <legend className="mb-3 text-sm font-semibold">What do you need?</legend>
                  <div className="flex flex-wrap gap-2">
                    {serviceOptions.map(([value, name]) => (
                      <label key={value} className="chip">
                        <input type="radio" name="service" value={value} required className="sr-only" checked={formData.service === value} onChange={() => handleInputChange('service', value)} />
                        <span>{name}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid gap-5 md:grid-cols-2">{text('name', 'Name')}{text('email', 'Email', 'email')}</div>
                {text('company', 'Company (optional)', 'text', false)}
                <div className="grid gap-5 md:grid-cols-2">{select('budget', 'Budget', budgets)}{select('timeline', 'Timeline', timelines)}</div>
                <label className="block text-sm font-semibold">Project details
                  <textarea className="field" rows={5} required maxLength={5000} value={formData.message} onChange={(e) => handleInputChange('message', e.target.value)} />
                </label>
                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={trap} onChange={(e) => setTrap(e.target.value)} />
                <button type="submit" disabled={loading} className="enter">{loading ? 'Sending…' : 'Send enquiry ↵'}</button>
              </form>
            )}
          </div>

          <aside className="space-y-4">
            {[
              { label: 'WhatsApp', value: contact.phone, href: contact.whatsapp },
              { label: 'Call us', value: contact.phone, href: contact.tel },
              { label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
            ].map((c) => (
              <a key={c.label} href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="post-card card block rounded-2xl bg-[#F2F4F1] p-6 text-[#1C1D20]">
                <span className="text-sm opacity-60">{c.label}</span>
                <span className="mt-1 block break-all text-lg font-bold">{c.value}</span>
              </a>
            ))}
            <div className="flex flex-wrap gap-3 pt-2 font-semibold">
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

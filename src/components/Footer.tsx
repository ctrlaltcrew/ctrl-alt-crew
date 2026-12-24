import { contact } from '@/config/contact';
import { Link } from 'react-router-dom';
import { Mail, Github, Linkedin, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-secondary border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <img 
              src="/logo-stamp.png" 
              alt="Ctrl Alt Crew Software House" 
              className="h-24 w-24 dark:invert opacity-80 hover:opacity-100 transition-opacity" 
            />
            <p className="text-muted-foreground text-sm">
              Rebooting old ideas into bold AI-powered solutions. 
              Your tech partners for the future.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { name: 'Home', path: '/' },
                { name: 'About', path: '/about' },
                { name: 'Services', path: '/services' },
                { name: 'Portfolio', path: '/portfolio' },
              ].map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path} 
                    className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Services</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/services">AI & Data Science</Link></li>
              <li><Link to="/services">Web Development</Link></li>
              <li><Link to="/services">Mobile Apps</Link></li>
              <li><Link to="/services">Chatbots & Automation</Link></li>
              <li><Link to="/services">RAG Pipelines</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Connect</h3>
            <ul className="mb-4 space-y-2 text-sm text-muted-foreground">
              <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li><a href={contact.tel}>{contact.phone}</a></li>
              <li><a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><a href={`mailto:${contact.careers}`}>Careers: {contact.careers}</a></li>
            </ul>
            <div className="flex space-x-4">
              <a 
                href={`mailto:${contact.email}`} 
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="h-5 w-5" aria-label="Mail" />
              </a>

              <a 
                href={contact.github} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Github className="h-5 w-5" aria-label="Github" />
              </a>

              <a 
                href={contact.linkedin} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin className="h-5 w-5" aria-label="Linkedin" />
              </a>
              
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} Ctrl Alt Crew. All rights reserved.
          </p>
          <p className="text-muted-foreground text-sm mt-2 md:mt-0">
            Debugging life's glitches, one line at a time.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

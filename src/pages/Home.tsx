import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Brain, Bot, Code } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import HeroKeys from '@/components/HeroKeys';

const Home = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative flex-grow flex items-center justify-center min-h-[100svh] pt-20 overflow-hidden">
        {/* Stark minimal grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]"></div>
        
        <div className="container relative z-10 px-4 flex flex-col items-center text-center">
          <HeroKeys />
          <p className="font-mono text-sm tracking-widest text-primary mb-4">CTRL ALT CREW</p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mb-6">
            Rebooting old ideas into bold AI-powered solutions
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mb-10">
            A software house building AI, web, mobile and automation products.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg"><Link to="/contact">Start a project</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/portfolio">See our work</Link></Button>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-32 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b-2 border-border pb-8">
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter uppercase">Expertise.</h2>
            <Link to="/services" className="text-lg font-bold tracking-widest uppercase text-muted-foreground hover:text-primary transition-colors flex items-center group mt-4 md:mt-0">
              All Services <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="rounded-xl border-2 border-border bg-transparent hover:border-primary transition-all duration-300 group">
              <CardContent className="p-10">
                <Brain className="w-12 h-12 mb-8 text-foreground group-hover:text-primary transition-colors" />
                <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">AI & Data Science</h3>
                <p className="text-muted-foreground font-light leading-relaxed">
                  Machine learning models and data pipelines engineered for real-world impact and massive scale.
                </p>
              </CardContent>
            </Card>
            
            <Card className="rounded-xl border-2 border-border bg-transparent hover:border-primary transition-all duration-300 group">
              <CardContent className="p-10">
                <Code className="w-12 h-12 mb-8 text-foreground group-hover:text-primary transition-colors" />
                <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">Web Development</h3>
                <p className="text-muted-foreground font-light leading-relaxed">
                  High-performance, beautifully designed web applications built with modern frameworks and strict standards.
                </p>
              </CardContent>
            </Card>
            
            <Card className="rounded-xl border-2 border-border bg-transparent hover:border-primary transition-all duration-300 group">
              <CardContent className="p-10">
                <Bot className="w-12 h-12 mb-8 text-foreground group-hover:text-primary transition-colors" />
                <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">Automation</h3>
                <p className="text-muted-foreground font-light leading-relaxed">
                  Intelligent chatbots and workflow automation that eliminate operational bottlenecks seamlessly.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-foreground text-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-7xl font-black mb-8 uppercase tracking-tighter">
            Ready to <br className="md:hidden" /> Build?
          </h2>
          <p className="text-xl md:text-2xl mb-12 max-w-2xl mx-auto font-light opacity-80">
            Let's engineer the future of your business with high-end software solutions.
          </p>
          <Button 
            asChild 
            size="lg" 
            className="bg-background text-foreground hover:bg-primary hover:text-primary-foreground text-xl px-12 py-8 rounded-xl font-black tracking-widest uppercase transition-all duration-300"
          >
            <Link to="/contact">Initialize Project</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;

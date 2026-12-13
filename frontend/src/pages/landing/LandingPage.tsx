import CallToAction from '../../components/landing/CallToAction';
import Faq from '../../components/landing/Faq';
import Features from '../../components/landing/Features';
import Hero from '../../components/landing/Hero';
import HowItWorks from '../../components/landing/HowItWorks';
import LandingFooter from '../../components/landing/LandingFooter';
import LandingHeader from '../../components/landing/LandingHeader';
import Spotlight from '../../components/landing/Spotlight';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function LandingPage() {
  useDocumentTitle('Organise your day, one list at a time');

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-navy px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <LandingHeader />
      <main id="main">
        <Hero />
        <Features />
        <HowItWorks />
        <Spotlight />
        <Faq />
        <CallToAction />
      </main>
      <LandingFooter />
    </div>
  );
}

import Hero from '../components/home/Hero';
import About from '../components/home/About';
import Services from '../components/home/Services';
import HowItWorks from '../components/home/HowItWorks';
import Gallery from '../components/home/Gallery';
import BookingCta from '../components/home/BookingCta';

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <HowItWorks />
      <Gallery />
      <BookingCta />
    </>
  );
}

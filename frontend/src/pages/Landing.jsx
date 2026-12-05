import Navbar from "../components/Navbar";
import Hero from "../features/landing/Hero";

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {/* Next: departments, trending courses (#courses), AI engines (#ai), teach banner, footer */}
      </main>
    </>
  );
}

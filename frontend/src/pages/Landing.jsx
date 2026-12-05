import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Hero from "../features/landing/Hero";
import CoursesSection from "../features/landing/CoursesSection";
import AiEngines from "../features/landing/AiEngines";
import TeachBanner from "../features/landing/TeachBanner";
import ChatWidget from "../features/landing/ChatWidget";

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <CoursesSection />
        <AiEngines />
        <TeachBanner />
      </main>
      <Footer />
      <ChatWidget />
    </>
  );
}

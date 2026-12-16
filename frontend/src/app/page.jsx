import { PawTrail } from "@/components/art/Doodles";
import Process from "@/components/home/Process";
import AboutUs from "@/components/home/AboutUs";
import Hero from "@/components/home/Hero";
import Reviews from "@/components/home/Reviews";
import Services from "@/components/home/Services";
import Steps from "@/components/home/Steps";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Services />
        <Process />
        <AboutUs />
        <PawTrail />
        <Steps />
        <Reviews />
      </main>
      <SiteFooter />
    </>
  );
}

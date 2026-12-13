import { Hero, Masthead } from "../components/masthead";
import { About, Capabilities, Contact, Focus, Footer } from "../components/portfolio-sections";
import { ProjectIndex } from "../components/project-index";

export default function Home() {
  return (
    <>
      <Masthead />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Focus />
        <ProjectIndex />
        <Capabilities />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

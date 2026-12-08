import Image from "next/image";
import { ContactForm } from "@/components/editorial/ContactForm";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import styles from "./studio.module.css";

export const metadata = pageMetadata("Tech Solutions", "Websites and custom software for Australian startups and businesses. Tell Playground what you want to build.", "/tech-solutions");

const services = [
  { title: "Websites", description: "Make a strong first impression and give customers a clear way to get in touch, book or buy.", examples: "Business websites, landing pages, online catalogues" },
  { title: "Digital products", description: "Turn an idea into a working product your customers can try, use and come back to.", examples: "MVPs, customer portals, web applications" },
  { title: "Custom software", description: "Make everyday work easier with software shaped around the way your business operates.", examples: "Internal tools, workflows, integrations" },
];

export default function TechSolutions() {
  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <div className={styles.heroTop}><p>Playground Tech Solutions</p><p>For Australian startups and businesses</p></div>
          <h1>Good ideas deserve<br className={styles.desktopBreak} /> great execution.</h1>
          <div className={styles.heroBottom}>
            <p>From your first website to the software your team uses every day, we bring your ideas to life with thoughtful design and custom code.</p>
            <a className={styles.button} href="#project">Start a conversation</a>
          </div>
          <div className={styles.visual}>
            <div className={styles.visualText}><span>Designed for the people who use it.</span><p>Clear, useful digital experiences for ambitious businesses.</p></div>
            <div className={styles.imageFrame}><Image src="/tech-solutions/interiors.webp" alt="Example of an interiors website with a visual product catalogue" width={1148} height={758} priority sizes="(max-width: 700px) 90vw, 55vw" /></div>
          </div>
        </div>
      </section>
      <section className={styles.services}>
        <div className={styles.wrap}>
          <div className={styles.sectionHeading}><h2>What we can build together</h2><p>Whether you are starting from scratch or improving what you already have, we can help you find the right way forward.</p></div>
          <div className={styles.serviceList}>{services.map((service) => (
            <article className={styles.service} key={service.title}><h3>{service.title}</h3><div><p>{service.description}</p><p className={styles.examples}>{service.examples}</p></div></article>
          ))}</div>
        </div>
      </section>
      <section className={styles.approach}>
        <div className={[styles.wrap, styles.approachGrid].join(" ")}>
          <div><h2>Built around your business, from the start.</h2><p>Every project starts with a conversation about your customers, your goals and the problems worth solving. Together, we shape a practical scope, design the experience and build what you need to move forward.</p><a href="#project">Discuss your idea</a></div>
          <div className={styles.approachImage}><Image src="/tech-solutions/cafes.webp" alt="Example of a café discovery website with venue listings" width={1862} height={930} sizes="(max-width: 700px) 90vw, 48vw" /></div>
        </div>
        <p className={[styles.wrap, styles.credit].join(" ")}>Website imagery from the Webstell Studio reference collection.</p>
      </section>
      <section className={styles.contact} id="project">
        <div className={[styles.wrap, styles.contactGrid].join(" ")}>
          <div><h2>Let’s make something useful.</h2><p>Tell us a little about your business and what you have in mind. We’ll take it from there.</p></div>
          <ContactForm initialTopic="project" initialMessage="" />
        </div>
      </section>
    </main>
  );
}

import React from "react";
import { resume } from "@/data/resume";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const About: React.FC = () => {
  return (
    <section id="about" className="py-24">
      <div className="container">
        <SectionHeading index="01" eyebrow="About" title="Science, technology and business" />

        <Reveal className="max-w-3xl space-y-5">
          {resume.about.map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="leading-relaxed text-muted-foreground md:text-lg">
              {paragraph}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
};

export default About;

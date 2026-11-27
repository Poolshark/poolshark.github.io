import React from "react";
import { ArrowUpRight } from "lucide-react";
import { resume } from "@/data/resume";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const Work: React.FC = () => {
  return (
    <section id="work" className="py-24">
      <div className="container">
        <SectionHeading
          index="02"
          eyebrow="Selected work"
          title="Problems I have worked on"
          description="Four examples from software, science, business and live sport, with my role and the outcome."
        />

        <ul className="grid gap-5 md:grid-cols-2">
          {resume.work.map((study, index) => {
            const rows = [
              { label: "My role", text: study.role },
              { label: "Scope", text: study.work },
              { label: "Outcome", text: study.outcome },
            ];
            return (
              <Reveal as="li" key={study.title} delay={index * 80}>
                <article className="flex h-full flex-col rounded-2xl border border-border/70 bg-card/50 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-primary/40 md:p-7">
                  <span className="self-start rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                    {study.category}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold leading-snug md:text-xl">{study.title}</h3>
                  <p className="mt-1 text-sm font-medium text-primary">{study.context}</p>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{study.summary}</p>

                  <dl className="mt-5 space-y-4">
                    {rows.map((row) => (
                      <div key={row.label}>
                        <dt className="font-mono text-xs uppercase tracking-widest text-muted-foreground/80">{row.label}</dt>
                        <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{row.text}</dd>
                      </div>
                    ))}
                  </dl>

                  {study.link && (
                    <a
                      href={study.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex items-center gap-1.5 self-start pt-6 font-mono text-sm text-primary underline-offset-4 hover:underline"
                    >
                      {study.link.label}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Work;

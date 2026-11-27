import React from "react";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { resume, type Publication } from "@/data/resume";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const OWN_NAME = "F. Ragossnig";

// Peer-reviewed papers first, then preprints, books and theses; newest first within each group.
const TYPE_ORDER = { preprint: 1, book: 2, thesis: 3 } as const;
const typeOrder = (publication: Publication) => (publication.type ? TYPE_ORDER[publication.type] : 0);

// DOI link for papers, catalogue link (labelled with the ISBN) for books.
const publicationLink = (publication: Publication) =>
  publication.doi
    ? { href: `https://doi.org/${publication.doi}`, label: `doi:${publication.doi}` }
    : publication.url
      ? { href: publication.url, label: publication.isbn ? `ISBN ${publication.isbn}` : publication.url }
      : undefined;
const publications = [...resume.publications].sort(
  (a, b) => typeOrder(a) - typeOrder(b) || b.year - a.year
);

// Highlights my own name in the author list.
const Authors: React.FC<{ authors: string }> = ({ authors }) => {
  const [before, ...rest] = authors.split(OWN_NAME);
  if (rest.length === 0) return <>{authors}</>;
  return (
    <>
      {before}
      <strong className="font-semibold text-foreground/90">{OWN_NAME}</strong>
      {rest.join(OWN_NAME)}
    </>
  );
};

const Badge: React.FC<{ children: React.ReactNode; muted?: boolean }> = ({ children, muted }) => (
  <span
    className={
      muted
        ? "rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground"
        : "rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary"
    }
  >
    {children}
  </span>
);

const PublicationItem: React.FC<{ publication: Publication }> = ({ publication }) => {
  const link = publicationLink(publication);
  return (
    <li className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-muted-foreground">{publication.year}</span>
        {publication.firstAuthor && <Badge>First author</Badge>}
        {publication.type === "preprint" && <Badge muted>Preprint</Badge>}
        {publication.type === "book" && <Badge muted>Book</Badge>}
        {publication.type === "thesis" && <Badge muted>MSc thesis</Badge>}
      </div>
      <p className="mt-2 font-medium leading-snug text-foreground">{publication.title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        <Authors authors={publication.authors} />
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        <span className="italic">{publication.venue}</span>
        {link && (
          <>
            {" · "}
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-primary underline-offset-4 hover:underline"
            >
              {link.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </>
        )}
      </p>
    </li>
  );
};

const Education: React.FC = () => {
  return (
    <section id="education" className="py-24">
      <div className="container">
        <SectionHeading index="05" eyebrow="Research & education" title="Research and education" />

        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {resume.education.filter((edu) => !edu.cvOnly).map((edu, index) => (
            <Reveal as="li" key={edu.degree} delay={index * 80}>
              <article className="flex h-full flex-col rounded-2xl border border-border/70 bg-card/50 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-primary/40">
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/25">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-border px-2.5 py-1 font-mono text-xs text-muted-foreground">
                    {edu.period.replace(/\s*-\s*/, " – ")}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold leading-snug">{edu.degree}</h3>
                <p className="mt-1 text-sm font-medium text-primary">{edu.institution}</p>
                {edu.description && (
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{edu.description}</p>
                )}
              </article>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-16 max-w-4xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold md:text-2xl">Publications</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Published as {resume.publishedName}.
              </p>
            </div>
            {resume.contact.orcid && (
              <a
                href={`https://${resume.contact.orcid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 self-start font-mono text-sm text-primary underline-offset-4 hover:underline sm:self-auto"
              >
                ORCID profile
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>

          <ol className="mt-6 divide-y divide-border/60 rounded-2xl border border-border/70 bg-card/50 backdrop-blur-sm">
            {publications.map((publication) => (
              <PublicationItem key={publication.doi ?? publication.isbn ?? publication.title} publication={publication} />
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
};

export default Education;

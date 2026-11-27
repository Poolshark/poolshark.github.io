export interface Experience {
  title: string;
  company: string;
  period: string;
  location?: string; // shown in the PDF CV
  description: string[];
  technologies?: string[];
}

export interface Education {
  degree: string;
  institution: string;
  period: string;
  description?: string;
  cvOnly?: boolean; // listed in the PDF CV but hidden on the website
}

export interface Language {
  name: string;
  level: string;
}

export type SkillGroupId = 'science' | 'engineering' | 'cloud' | 'ai' | 'leadership' | 'business';

// Skills are grouped by area and described with real context
// instead of self-rated scores.
export interface SkillGroup {
  id: SkillGroupId;
  title: string;
  summary: string;
  skills: string[];
}

export interface Highlight {
  value: string;
  label: string;
}

// A short case study: what it was, my role, what I did and the outcome.
// Only user-confirmed or publicly verifiable facts belong here.
export interface CaseStudy {
  category: string;
  title: string;
  context: string;
  summary: string;
  role: string;
  work: string;
  outcome: string;
  link?: { label: string; href: string };
}

export interface Publication {
  authors: string; // "F. Ragossnig" is highlighted when rendered
  year: number;
  title: string;
  venue: string;
  doi?: string;
  isbn?: string; // books: shown instead of a DOI, linked to `url`
  url?: string;
  firstAuthor?: boolean;
  type?: 'preprint' | 'thesis' | 'book';
  cv?: boolean; // listed under "Selected publications" in the PDF CV
}

export interface Resume {
  name: string;
  publishedName: string; // name used on scientific publications
  title: string;
  summary: string;
  highlights: Highlight[];
  about: string[];
  work: CaseStudy[];
  experience: Experience[];
  education: Education[];
  publications: Publication[];
  skills: SkillGroup[];
  additionalSkills?: string[]; // extra tools listed in the PDF CV only
  languages: Language[];
  contact: {
    email: string;
    phone?: string; // only printed in the PDF CV
    location?: string;
    website?: string;
    linkedin?: string;
    github?: string;
    bluesky?: string;
    orcid?: string;
  };
}

export const resume: Resume = {
  name: "Flo Ragossnig",
  publishedName: "Florian Ragossnig",
  title: "Scientist | Technology Leader | Entrepreneur",
  summary: "Scientist, software engineer and entrepreneur with experience across research, technology leadership and business management. Seven years of computational astrophysics research and university teaching at the University of Vienna; more than 15 years of software development, including five as CTO of Codeversity. Co-founder of Heatscoring PRO, a live-scoring platform for professional sports competitions, and from 2005 to 2019 manager of a windsurfing and sailing centre in Greece. MSc degrees in Astrophysics and Artificial Intelligence.",
  highlights: [
    { value: "15+", label: "Years building software" },
    { value: "7", label: "Years of research and university teaching" },
    { value: "3", label: "Companies founded or co-founded" }
  ],
  about: [
    "I trained as an astrophysicist at the University of Vienna and worked there as a researcher and lecturer from 2013 to 2020, studying primordial planetary atmospheres and protostellar disks. Much of the work was computational. With colleagues in my research group, I developed an implicit numerical model that follows a protostellar disk over its lifetime using large timesteps, with an adaptive grid that keeps accuracy where it is needed. My first-author paper in Computer Physics Communications describes the model, which became the group's TAPIR code. I also taught lectures and tutorials for around 80 students, supervised five theses, and contributed to the proposals and reporting of the national research network Pathways to Habitability.",
    "From 2005 to 2019 I also managed Kefalos Windsurfing & Sailing in Greece, a seasonal business with about five staff and around 100 customers a week. Over approximately three years I increased its annual pre-tax earnings by about 39%, while running operations, marketing, tour-operator relationships and equipment investment, and still teaching when needed.",
    "I have built software for more than 15 years: through my consulting company Webleaders since 2012, and as CTO of Codeversity from 2020 to 2025, where I developed the core application framework, recruited and led a team of about five developers, and contributed to the move to a cloud-delivered learning management system. Today I am co-founder and lead engineer of Heatscoring PRO, and through Synaptra Labs I advise teams on adopting AI in software development.",
    "In professional windsurfing, I have judged around 25 to 30 international competitions, as head judge of the Freestyle Pro Tour and as judge and technical judge for the PWA, and managed about 15 events. What connects these roles is a way of working: understanding a complex problem, structuring it, deciding on the evidence, and leading people to a practical result."
  ],
  work: [
    {
      category: "Product",
      title: "Heatscoring PRO",
      context: "Co-founded in 2025",
      summary: "A commercial, multi-tenant SaaS platform for running professional sports competitions, from athlete registration to live scores on the broadcast.",
      role: "Co-founder and lead engineer: product direction, technical architecture, customer acquisition, commercial discussions, onboarding and on-site event support.",
      work: "Live judging and scoring with real-time synchronisation and offline-first judging; configurable scoring for five disciplines; brackets and rankings; athlete registration and payments; broadcast overlays and white-label deployments.",
      outcome: "Used at more than 20 events. The PWA and the Freestyle Pro Tour have been onboarded, and approximately 15 to 20 judges have used the platform.",
      link: { label: "heatscoringpro.com", href: "https://heatscoringpro.com" }
    },
    {
      category: "Research",
      title: "Simulating protostellar disks over their lifetime",
      context: "University of Vienna",
      summary: "A numerical model that follows the dynamical evolution of a protostellar disk over long astrophysical timescales.",
      role: "Developed and co-developed with my research group; first author of the method paper.",
      work: "An implicit radiation-hydrodynamics scheme in 1+1D that allows large timesteps, on an adaptive grid that keeps accuracy where it is required, including the disk's self-gravity.",
      outcome: "Published in Computer Physics Communications (2020). The model became the group's TAPIR code, used in later studies such as Steiner et al. (2021, A&A).",
      link: { label: "doi:10.1016/j.cpc.2020.107437", href: "https://doi.org/10.1016/j.cpc.2020.107437" }
    },
    {
      category: "Business",
      title: "Managing a seasonal sports business",
      context: "Kefalos Windsurfing & Sailing, 2005 – 2019",
      summary: "A windsurfing and sailing centre in Greece with a six-month season and around 100 customers a week (an estimated 2,400 customer visits per season).",
      role: "Centre manager and head of IT, managing about five employees.",
      work: "Instructors, lessons and on-site operations; equipment investment decisions; marketing and tour-operator relationships; customer service, guest trips and activities; the website and online booking system.",
      outcome: "Increased annual pre-tax earnings, after staff, rent and equipment costs, by about 39% over approximately three years."
    },
    {
      category: "Operations",
      title: "Judging and running international competitions",
      context: "Professional windsurfing: PWA and Freestyle Pro Tour",
      summary: "International windsurfing competitions. The events I managed involved, on average, about 50 athletes and 10 staff.",
      role: "Head judge of the Freestyle Pro Tour in recent seasons, a role that included event management; since 2023 judge and technical judge for the PWA, responsible for the scoring system.",
      work: "Depending on the event: race crew and course setup, heat management, judging formats and judge coordination, competition safety, coordination with live-stream and broadcast teams, athlete programmes, annual general meetings, and correspondence with athletes and local organisers.",
      outcome: "Judged around 25 to 30 international events, managed approximately 15 of them independently, and organised three further events."
    }
  ],
  experience: [
    {
      title: "Co-founder & Lead Engineer",
      company: "Heatscoring PRO",
      period: "2025 - Present",
      description: [
        "Co-founded a multi-tenant SaaS platform for judging and running professional sports competitions: used at more than 20 events, with the Professional Windsurfers Association (PWA) and the Freestyle Pro Tour onboarded and approximately 15 to 20 judges using it",
        "Lead product direction, customer acquisition, commercial discussions, pricing, onboarding and on-site event support; designed a revenue model combining event licensing, registration fees, maintenance and custom development",
        "Built real-time scoring and broadcast feeds, offline-first judging, configurable scoring for five disciplines, brackets and rankings, athlete registration with Stripe Connect payments, and white-label deployments"
      ],
      technologies: [
        "Next.js",
        "React",
        "TypeScript",
        "tRPC",
        "PostgreSQL",
        "Prisma",
        "Supabase",
        "IndexedDB",
        "WorkOS",
        "Stripe Connect",
        "Vercel",
        "Playwright"
      ]
    },
    {
      title: "Founder & AI Consultant",
      company: "Synaptra Labs",
      period: "2025 - Present",
      description: [
        "Founded an AI consultancy for small businesses and independent developers, focused on practical AI adoption in software development, including agentic and AI-assisted engineering workflows",
        "Assess technical feasibility, infrastructure, operating costs, implementation risks and the human oversight needed, and whether a proposed workflow meets a genuine business requirement; set up and optimise AI development tooling",
        "Designed and prototyped RAG systems, AI agents and automated workflows, including a legal document generator in which several agents retrieve data from the Austrian legal information system (RIS)"
      ],
      technologies: [
        "Python",
        "TypeScript",
        "React",
        "Node.js",
        "OpenAI",
        "Claude",
        "Vertex AI",
        "Vercel"
      ]
    },
    {
      title: "Founder & CEO",
      company: "Webleaders",
      period: "2012 - Present",
      location: "Vienna, Austria",
      description: [
        "Founded and run a software development and technical consulting business; acquire clients and manage commercial relationships, project planning and delivery",
        "Translate business requirements into technical solutions, advise clients on technology choices and trade-offs, and develop custom web applications"
      ],
      technologies: [
        "TypeScript", "React", "Next.js", "Node.js", "PHP", "Python", "PostgreSQL", "Docker", "AWS", "Vercel"
      ],
    },
    {
      title: "Head Judge & Technical Lead",
      company: "Freestyle Pro Tour · PWA",
      period: "2017 - Present",
      description: [
        "Competition judge for the Freestyle Pro Tour since 2017 and head judge in recent seasons; since 2023 also judge and technical judge for the PWA, responsible for the scoring system",
        "Judged around 25 to 30 international windsurfing events; managed approximately 15 of them independently, with on average about 50 athletes and 10 staff, and organised three further events",
        "Depending on the event: race crew, course setup, heat management, judging formats, judge coordination and competition safety, and work with broadcast teams, local organisers and athletes, including annual general meetings",
        "Developed and maintained live-scoring software and competition tools"
      ],
      technologies: ["PHP", "WordPress", "Preact", "React", "Docker", "TypeScript", "JavaScript", "GitHub", "GraphQL", "REST", "JoT", "Bun"]
    },
    {
      title: "Chief Technology Officer",
      company: "Codeversity",
      period: "2020 - 2025",
      location: "Vienna, Austria",
      description: [
        "Developed the core application framework and defined the software architecture, technology strategy and infrastructure, including AWS",
        "Built the engineering team: recruited, mentored and led about five developers within a fully remote, cross-functional team of about seven, including project management and UX/UI design",
        "Contributed to the move from an on-premises-oriented approach to a cloud-delivered learning management system, used by organisations including the European Systemic Business Academy, Österreich Werbung and Austro Control",
        "Managed engineering priorities and delivery with business leadership, product management and design, balancing commercial requirements, technical feasibility and software quality"
      ],
      technologies: ["React", "TypeScript", "JavaScript", "GraphQL", "Node.js", "AWS", "Dgraph", "Jira", "Bitbucket", "GitLab", "Auth0", "JoT"]
    },
    {
      title: "Senior Full-Stack Developer (Contract)",
      company: "Kalbeck Digital",
      period: "2020 - 2022",
      location: "Vienna, Austria",
      description: [
        "Developed and integrated full-stack web applications",
        "Provided architecture consulting, code reviews and technical guidance"
      ],
      technologies: ["TypeScript", "JavaScript", "Node.js", "PHP", "WordPress", "GraphQL"]
    },
    {
      title: "Researcher & Lecturer",
      company: "University of Vienna",
      period: "2013 - 2020",
      location: "Vienna, Austria",
      description: [
        "Researched primordial planetary atmospheres and protostellar disks; developed and co-developed an implicit numerical model (the TAPIR code) that simulates disk evolution over long astrophysical timescales, using an adaptive grid to keep accuracy where needed",
        "Co-authored papers in A&A, Computer Physics Communications, AJ and Icarus, two as first author; presented at international conferences and at hearings of the research network",
        "Contributed to proposals and reporting for the FWF national research network (NFN) Pathways to Habitability, mainly during its second funding phase; both phases were successful",
        "Taught lectures and tutorials for around 80 students on average (Theoretical Astrophysics, Mathematical & Physical Methods in Astrophysics, Numerical Models); supervised three bachelor's and two master's theses"
      ],
      technologies: ["Fortran", "Python", "Node.js", "PHP", "LaTeX", "Mathematica", "Bash"]
    },
    {
      title: "Centre Manager & Head of IT",
      company: "Kefalos Windsurfing & Sailing",
      period: "2005 - 2019",
      location: "Kefalos, Greece",
      description: [
        "Managed a seasonal windsurfing and sailing centre with about five employees and around 100 customers a week over a six-month season (an estimated 2,400 customer visits per season)",
        "Increased annual pre-tax earnings (after staff, rent and equipment costs) by about 39% over approximately three years",
        "Responsible for staffing, financial planning, equipment investments, instructors, lessons, on-site operations, marketing, tour-operator relationships and customer service; taught when needed",
        "Organised guest trips and activities; built and maintained the company website and online booking system"
      ],
      technologies: ["PHP", "WordPress", "Google Ads", "SEO"]
    }
  ],
  education: [
    {
      degree: "Master of Science in Artificial Intelligence",
      institution: "IU International University of Applied Sciences, Munich, Germany",
      period: "2024 - 2025",
      description: "Natural language processing and computer vision, with a focus on visual question answering. First-author preprint on fusion architectures in VQA systems (2026)."
    },
    {
      degree: "Master of Science in Astronomy and Astrophysics",
      institution: "University of Vienna, Vienna, Austria",
      period: "2011 - 2013",
      description: "High-energy astrophysics. Thesis on particle acceleration in galactic winds."
    },
    {
      degree: "Bachelor of Science in Astronomy and Astrophysics",
      institution: "University of Vienna, Vienna, Austria",
      period: "2008 - 2011",
      description: "Computational science, with a focus on celestial mechanics."
    },
    {
      degree: "Studies in Mechanical Engineering",
      institution: "Technical University of Vienna, Vienna, Austria",
      period: "2007",
      cvOnly: true
    },
    {
      degree: "Studies in Mechanical Engineering",
      institution: "Technical University of Munich, Munich, Germany",
      period: "2003",
      cvOnly: true
    }
  ],
  // Verified against ORCID, Crossref, OpenAlex and arXiv (November 2026).
  // arXiv:2001.03425 is deliberately absent: it was withdrawn in 2020.
  publications: [
    {
      authors: "F. Ragossnig, E. A. Dorfi, B. Ratschiner, L. Gehrig, D. Steiner, A. Stökl, C. P. Johnstone",
      year: 2020,
      title: "1+1D implicit disk computations",
      venue: "Computer Physics Communications 256, 107437",
      doi: "10.1016/j.cpc.2020.107437",
      firstAuthor: true,
      cv: true
    },
    {
      authors: "F. Ragossnig, A. Stökl, E. A. Dorfi, C. P. Johnstone, D. Steiner, M. Güdel",
      year: 2018,
      title: "Interaction of infalling solid bodies with primordial atmospheres of disk-embedded planets",
      venue: "Astronomy & Astrophysics 618, A19",
      doi: "10.1051/0004-6361/201832681",
      firstAuthor: true,
      cv: true
    },
    {
      authors: "D. Steiner, L. Gehrig, B. Ratschiner, F. Ragossnig, E. I. Vorobyov, M. Güdel, E. A. Dorfi",
      year: 2021,
      title: "Time-dependent, long-term hydrodynamic simulations of the inner protoplanetary disk I: The importance of stellar magnetic torques",
      venue: "Astronomy & Astrophysics 655, A110",
      doi: "10.1051/0004-6361/202140447"
    },
    {
      authors: "H. Lammer, M. Leitzinger, M. Scherf, et al., incl. F. Ragossnig",
      year: 2020,
      title: "Constraining the early evolution of Venus and Earth through atmospheric Ar, Ne isotope and bulk K/U ratios",
      venue: "Icarus 339, 113551",
      doi: "10.1016/j.icarus.2019.113551"
    },
    {
      authors: "E. A. Dorfi, D. Steiner, F. Ragossnig, D. Breitschwerdt",
      year: 2019,
      title: "Time-dependent galactic winds II: Effects of boundary variations in the disc and galactic halo",
      venue: "Astronomy & Astrophysics 630, A107",
      doi: "10.1051/0004-6361/201935940"
    },
    {
      authors: "E. A. Dorfi, F. Ragossnig",
      year: 2018,
      title: "Interaction of solid bodies with atmospheres of protoplanets",
      venue: "Proceedings of the IAU 14 (S345), 351–352",
      doi: "10.1017/S1743921319001996"
    },
    {
      authors: "D. Bancelin, E. Pilat-Lohinger, T. I. Maindl, F. Ragossnig, C. Schäfer",
      year: 2017,
      title: "The influence of orbital resonances on the water transport to objects in the circumprimary habitable zone of binary star systems",
      venue: "The Astronomical Journal 153, 269",
      doi: "10.3847/1538-3881/aa7202"
    },
    {
      authors: "F. Ragossnig, A. Schwerk, T. Lu",
      year: 2026,
      title: "Comparative analysis of early and hybrid fusion architectures in visual question answering systems",
      venue: "SSRN",
      doi: "10.2139/ssrn.6367417",
      firstAuthor: true,
      type: "preprint",
      cv: true
    },
    {
      // Catalogue record of the German National Library (DNB)
      authors: "F. Ragossnig",
      year: 2013,
      title: "Teilchenbeschleunigung in Stoßwellen: Berechnung und numerische Methodik zur Beschleunigung kosmischer Strahlung (Particle acceleration in shock waves: calculation and numerical methods for the acceleration of cosmic rays)",
      venue: "AV Akademikerverlag, Saarbrücken",
      isbn: "978-3-639-47240-0",
      url: "https://d-nb.info/1037675401",
      type: "book",
      cv: true
    },
    {
      authors: "F. Ragossnig",
      year: 2013,
      title: "Teilchenbeschleunigung in galaktischen Winden (Particle acceleration in galactic winds)",
      venue: "MSc thesis, University of Vienna",
      doi: "10.25365/thesis.28653",
      type: "thesis"
    }
  ],
  skills: [
    {
      id: "science",
      title: "Science & Modelling",
      summary: "Seven years of computational astrophysics research: numerical modelling of dynamical systems, published in peer-reviewed journals.",
      skills: ["Numerical Simulation", "Mathematical Modelling", "Fortran", "Python", "Mathematica", "LaTeX", "Bash"]
    },
    {
      id: "engineering",
      title: "Software Engineering",
      summary: "Full-stack product development and architecture, from data model to real-time, offline-first interfaces used live at international events.",
      skills: ["TypeScript", "React", "Next.js", "Node.js", "tRPC", "GraphQL", "PostgreSQL", "Prisma", "Supabase", "IndexedDB", "System Architecture"]
    },
    {
      id: "cloud",
      title: "Cloud & Delivery",
      summary: "Automated releases across multiple environments, with end-to-end tests and load testing before anything ships.",
      skills: ["AWS", "Vercel", "Docker", "CI/CD", "Playwright"]
    },
    {
      id: "ai",
      title: "Applied AI",
      summary: "Practical AI in software engineering: agents, retrieval and automation, assessed for feasibility, cost and oversight. Backed by an MSc in Artificial Intelligence.",
      skills: ["Agentic Development", "AI Agents", "RAG Systems", "OpenAI", "Claude", "Vertex AI", "NLP", "Computer Vision", "Neural Networks (CNN, RNN)"]
    },
    {
      id: "leadership",
      title: "Leadership",
      summary: "Five years as CTO, a business with about five staff, and head judge at international competitions: recruiting, mentoring and leading people.",
      skills: ["Team Building", "Recruiting", "Mentoring", "Technology Strategy", "Stakeholder Coordination", "Agile Methodologies"]
    },
    {
      id: "business",
      title: "Business & Operations",
      summary: "Running a profitable seasonal business, acquiring consulting clients and managing live international competitions.",
      skills: ["Business Management", "Client Acquisition", "Marketing", "Customer Relationships", "Event Operations", "Competition Management", "Competition Safety"]
    }
  ],
  additionalSkills: [
    "Go", "Rust", "C", "C++", "SQL", "MySQL", "HTML", "CSS", "SASS", "Relay", "Dgraph",
    "Webpack", "Git", "GitHub", "GitLab", "Bitbucket", "Jira", "Auth0", "Linux", "macOS"
  ],
  languages: [
    { name: "German", level: "Native" },
    { name: "English", level: "Fluent (academic)" },
    { name: "Spanish", level: "A2 (beginner)" }
  ],
  contact: {
    email: "flo.ragossnig@icloud.com",
    location: "Vienna, Austria",
    website: "poolshark.github.io",
    linkedin: "linkedin.com/in/flo-ragossnig-44b74aa3/",
    github: "github.com/Poolshark",
    bluesky: "bsky.app/profile/florag.bsky.social",
    orcid: "orcid.org/0000-0002-4374-4697"
  }
};

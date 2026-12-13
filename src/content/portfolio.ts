type ProjectStatus = "Planned" | "In Development" | "Completed" | "Deployed" | "Archived";

export type Project = {
  number: string;
  slug: string;
  title: string;
  category: string;
  status: ProjectStatus;
  summary: string;
  details: readonly { heading: string; text: string }[];
  technologies?: readonly string[];
  links?: readonly { label: string; href: string }[];
  artwork: { src: string; alt: string; caption: string };
};

export const profile = {
  name: "Ricky Joe Sanglay",
  role: "Computer Science student & developer",
  github: "https://github.com/rickysanglay",
  handle: "@rickysanglay",
  focus: "Software engineering, creative web development, backend systems, and database design",
  about: "I’m a Computer Science student exploring how software is designed, built, and tested. I learn through coursework and hands-on projects, from shaping a web interface to understanding the architecture, backend, and data behind it.",
} as const;

export const projects: readonly Project[] = [
  {
    number: "001",
    slug: "digital-identity",
    title: "R// Digital Identity",
    category: "Personal Portfolio / Creative Development",
    status: "In Development",
    summary: "An independent digital identity and developer portfolio shaped by Tokyo streetwear and cyber-brutalist design.",
    details: [
      { heading: "Design and implementation", text: "Responsive editorial layouts pair original SVG and CSS artwork with centralized design tokens and expressive motion. The static-first site includes keyboard navigation, reduced-motion support, and Playwright browser checks." },
      { heading: "Project authorship", text: "A personal project directed by Ricky Joe Sanglay and built with AI-assisted implementation." },
    ],
    technologies: ["Next.js App Router", "TypeScript", "Tailwind CSS", "SVG", "Playwright"],
    links: [{ label: "R// source repository", href: "https://github.com/rickysanglay/r-noir" }],
    artwork: {
      src: "/media/digital-identity.svg",
      alt: "R// project index wireframe showing an editorial masthead, project register, and content sections.",
      caption: "Portfolio layout schematic",
    },
  },
  {
    number: "002",
    slug: "pasabuy",
    title: "Pasabuy",
    category: "E-commerce / System Design",
    status: "Planned",
    summary: "An e-commerce concept for a shopper-assisted purchasing workflow, from a purchase request through shopper assistance to the intended purchase.",
    details: [{ heading: "Proposed database", text: "Neon PostgreSQL is under consideration for the project’s database." }],
    artwork: {
      src: "/media/pasabuy.svg",
      alt: "Concept diagram from purchase request, to shopper assistance, to purchase.",
      caption: "Concept workflow",
    },
  },
];

export const focusAreas = [
  { title: "Software Engineering", description: "Explore software architecture, design patterns, and well-defined interfaces." },
  { title: "Creative Web Development", description: "Build responsive editorial interfaces with accessible interactions and motion." },
  { title: "Backend Systems & Database Design", description: "Study application logic, relational data, and how systems persist information." },
] as const;

export const capabilities = [
  { title: "Coursework", items: ["Java", "Object-oriented design", "Design patterns"] },
  { title: "Portfolio implementation", items: ["HTML", "CSS", "JavaScript", "TypeScript", "Next.js", "Tailwind CSS", "Playwright"] },
] as const;

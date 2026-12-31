export const techStackData = {
  frontend: [
    {
      name: "React",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
    },
    {
      name: "JavaScript",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
    },
    {
      name: "TypeScript",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
    },
    {
      name: "SCSS",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sass/sass-original.svg",
    },
    {
      name: "HTML5",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
    },
    {
      name: "CSS3",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
    },
    {
      name: "Axios",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/axios/axios-plain.svg",
    },
    {
      name: "Material UI",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/materialui/materialui-original.svg",
    },
    {
      name: "Webpack",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/webpack/webpack-original.svg",
    },
    {
      name: "Next.js",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
    },
    {
      name: "Tailwind CSS",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
    },
    {
      name: "Date-fns",
      logo: "https://github.com/date-fns.png?size=64",
    },
  ],
  backend: [
    {
      name: "Node.js",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
    },
    {
      name: "Express",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg",
    },
    {
      name: "MongoDB",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
    },
    {
      name: "PostgreSQL",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
    },
    {
      name: "Postman",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postman/postman-original.svg",
    },
    {
      name: "Docker",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
    },
    {
      name: "Firebase",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
    },
    {
      name: "Supabase",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg",
    },
    {
      name: "Jotai",
      logo: "https://github.com/pmndrs.png?size=64",
    },
    {
      name: "Tanstack Query",
      logo: "https://tanstack.com/favicon-32x32.png",
    },
    {
      name: "Cloudflare",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cloudflare/cloudflare-original.svg",
    },
    {
      name: "Redis",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg",
    },
  ],
  extra: [
    {
      name: "Git",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
    },
    {
      name: "GitHub",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
    },
    {
      name: "Jest",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jest/jest-plain.svg",
    },
    {
      name: "Vercel",
      logo: "https://cdn.worldvectorlogo.com/logos/vercel.svg",
    },
    {
      name: "Stripe",
      logo: "https://cdn.worldvectorlogo.com/logos/stripe-4.svg",
    },
  ],
};

// Logos for libraries that appear in project stacks but not in the skills list above
const projectOnlyLogos = {
  "redux toolkit": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redux/redux-original.svg",
  bootstrap: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bootstrap/bootstrap-original.svg",
};

export const techMap = [...techStackData.frontend, ...techStackData.backend, ...techStackData.extra].reduce(
  (map, tech) => {
    if (tech.logo) map[tech.name.toLowerCase()] = tech.logo;
    return map;
  },
  { ...projectOnlyLogos }
);

/*
 * Project entries. Every description, feature and tech tag below is grounded in
 * the project's repository (dependencies / routes) or its live site — keep it
 * that way: no claims that can't be shown.
 *
 * imageUrl: null  → card shows a "no preview yet" placeholder
 * imageSize:      intrinsic pixel size of the screenshot (for next/image)
 * repo:     "public" | "private" | null (no repository to show)
 * livePreview: true when the live site allows being framed — cards then show the
 *           running site (scaled down) on top of the screenshot
 * slug:     the URL segment (/projects/<slug>) — keep stable once published;
 *           old /projects/<id> URLs redirect here (see next.config.mjs)
 */
export const allProjects = [
  {
    id: "p1",
    slug: "evolve",
    title: "Evolve Classroom",
    shortTitle: "Evolve",
    description: "A website for Evolve, a project-based IT training programme: it presents the programme, its course catalogue and why to choose it, with an enquiry form for prospective students.",
    features: [
      "Landing page presenting the programme and its course catalogue",
      "Enquiry / contact form in a modal",
      "Scroll-triggered animations with Framer Motion",
      "Responsive layout styled with SCSS"
    ],
    link: "https://evolve-fawn.vercel.app/",
    github: "https://github.com/Arigbo/evolve",
    repo: "public",
    imageUrl: "/evolve-home.webp",
    imageSize: { width: 1366, height: 682 },
    livePreview: true,
    techStack: ["Next.js", "React", "SCSS", "Framer Motion"],
    category: "Frontend",
  },
  {
    id: "p2",
    slug: "ralonick",
    title: "Ralonick Company Website",
    shortTitle: "Ralonick",
    description: "Corporate website for Ralonick, a Nigerian construction and oil & gas services company — presenting its services (design, engineering, procurement, fabrication and repair of GRE/GRP pipe systems), company profile and projects.",
    features: [
      "Hero carousel showcasing the company's services (Swiper)",
      "Company profile, services and contact sections",
      "Scroll animations with AOS",
      "Responsive layout built with Bootstrap and SCSS"
    ],
    link: "https://ralonic.vercel.app/",
    github: "https://github.com/Arigbo/ralonick",
    repo: "public",
    imageUrl: "/ralonic.png",
    imageSize: { width: 1347, height: 680 },
    livePreview: true,
    techStack: ["Next.js", "TypeScript", "Bootstrap", "SCSS"],
    category: "Frontend",
  },
  {
    id: "p3",
    slug: "carekey",
    title: "CareKey Healthcare Portal",
    shortTitle: "CareKey",
    description: "Patient-owned health records for Nigeria: patients keep their medical history in one secure place and share it only with the doctors they choose; doctors manage their patients, access requests and medical records.",
    features: [
      "Separate patient and doctor dashboards with authentication",
      "Patient onboarding and doctor selection",
      "Private patient–doctor chat",
      "Medical records written with a rich-text editor (Tiptap), with record history",
      "Record sharing and a clinic partnership page"
    ],
    link: "https://carekey.vercel.app/",
    github: null,
    repo: "private",
    imageUrl: "/carekey.png",
    imageSize: { width: 1366, height: 682 },
    // the site sends X-Frame-Options: DENY, so it can't be shown in a live frame
    livePreview: false,
    techStack: ["Next.js", "TypeScript", "Firebase", "Firebase Data Connect", "Tailwind CSS"],
    category: "Full-Stack",
  },
  {
    id: "p9",
    slug: "quickdriverscard",
    title: "Quick Drivers Card",
    shortTitle: "Quick Drivers Card",
    description: "Printable driver ID cards with QR codes: scan a card to see whether the driver's vehicle documents are valid. I'm still working on this. The demo cards open on any phone, and cards for new drivers are next.",
    features: [
      "Dashboard for registering drivers and their vehicles",
      "Printable ID cards with QR codes, exportable as an image or PDF",
      "Driver record that a card's QR code opens, showing whether documents are valid, expiring or expired (demo cards for now)",
      "Driver document uploads with a document history",
      "Animated landing page with Framer Motion and smooth scrolling (Lenis)"
    ],
    link: "https://quickdriverscard.vercel.app/",
    github: "https://github.com/Arigbo/quickdriverscard",
    repo: "public",
    imageUrl: "/quickdriverscard.png",
    imageSize: { width: 1366, height: 682 },
    livePreview: true,
    techStack: ["Next.js", "React", "SCSS", "Framer Motion", "jsPDF"],
    category: "Frontend",
  },
  {
    id: "p5",
    slug: "myreport",
    title: "MyReport Performance Platform",
    shortTitle: "MyReport",
    description: "A secure field service and student reporting application. Empowers service supervisors and academic instructors to compile, format, preview, and generate client-ready PDF performance analytics reports.",
    features: [
      "Field inspection report creation builder",
      "Student progress and grades assessment logs",
      "Real-time rendering preview window",
      "PDF reporting output compilation",
      "Analytics summaries and graphs dashboard"
    ],
    link: "",
    github: null,
    repo: null,
    imageUrl: null,
    techStack: ["Next.js", "TypeScript", "Firebase", "Firestore", "SCSS"],
    category: "Full-Stack",
  },
  {
    id: "p7",
    slug: "lodger",
    title: "Lodger Student Housing",
    shortTitle: "Lodger",
    description: "A student-housing marketplace: students find, book and pay for rentals near campus, while landlords list properties and manage leases, tenants, maintenance and payouts.",
    features: [
      "Separate student and landlord portals — listings, bookmarks, leases, tenancy, messages and notifications",
      "Stripe payments and Stripe Connect payouts for landlords, with webhooks",
      "AI image checks on listing photos (Gemini)",
      "Property locations on interactive maps (Leaflet)",
      "Rate limiting with Upstash Redis and transactional email via Resend"
    ],
    link: "https://lodger-ancient.vercel.app/",
    github: "https://github.com/Arigbo/lodger",
    repo: "public",
    imageUrl: "/lodger-home.webp",
    imageSize: { width: 1366, height: 682 },
    livePreview: true,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase", "Stripe", "Redis", "Resend", "Gemini"],
    category: "Full-Stack",
  },
  {
    id: "p8",
    slug: "weather-app",
    title: "Weather App",
    shortTitle: "Weather App",
    description: "A weather app with a plain-language summary of what's coming, a 24-hour strip and a real 7-day forecast for any searched place or your location — plus weather alerts that can arrive as notifications, even with the app closed.",
    features: [
      "Current conditions with a plain-language headline, feels-like temperature, high and low",
      "24-hour strip with rain chances and sunrise/sunset markers; 7-day rows that expand into day details",
      "Detail tiles: UV, wind, humidity and dew point, precipitation, air quality, visibility and pressure",
      "Alerts for rain, severe weather, wind, heat, cold and UV — in the app or as push notifications (Web Push, background sync)",
      "Keyboard-friendly search, use-my-location, starred places and recent searches",
      "Installable PWA with an offline app shell and cached forecasts; °C/°F, 12/24-hour, light and dark themes",
      "Forecast data from Open-Meteo, so no API key ships to the browser; CI runs lint, typecheck, unit tests and build"
    ],
    link: "https://ancients-weather.vercel.app/",
    github: "https://github.com/Arigbo/weather-app",
    repo: "public",
    imageUrl: "/weather-app.png",
    imageSize: { width: 1366, height: 682 },
    // the site sends X-Frame-Options: DENY, so it can't be shown in a live frame
    livePreview: false,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "TanStack Query", "Jotai", "Web Push", "PWA", "Vitest"],
    category: "Full-Stack",
  }
];

/** Canonical path for a project page */
export const projectPath = (project) => `/projects/${project.slug}`;

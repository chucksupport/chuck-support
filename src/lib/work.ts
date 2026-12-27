export type WorkItem = {
  name: string;
  /** One plain line on what it is */
  line: string;
  href: string;
  /** 960x540 screenshot in public/images/work */
  image: string;
};

/** Chuck's own products. */
export const products: WorkItem[] = [
  {
    name: "Lead Collie",
    line: "Lead follow-up for local businesses.",
    href: "https://leadcollie.com",
    image: "/images/work/leadcollie.webp",
  },
  {
    name: "Homeroomie",
    line: "AI lesson plans for teachers.",
    href: "https://homeroomie.com",
    image: "/images/work/homeroomie.webp",
  },
  {
    name: "BitQuests",
    line: "A quest game played at real local businesses.",
    href: "https://bitquest.app",
    image: "/images/work/bitquests.webp",
  },
  {
    name: "Dawnling",
    line: "A free, private website for families with a baby in the NICU.",
    href: "https://dawnling.com",
    image: "/images/work/dawnling.webp",
  },
];

/** Sites built for clients. Add one only with the owner's permission. */
export const clientWork: WorkItem[] = [
  {
    name: "Latte Blooms",
    line: "Flowers and coffee, delivered as a gift.",
    href: "https://latteblooms.com",
    image: "/images/work/latte-blooms.webp",
  },
  {
    name: "B's Trash Bin Cleaning",
    line: "Trash bin cleaning and pressure washing.",
    href: "https://bstrashbincleaning.com",
    image: "/images/work/bs-cleaning.webp",
  },
  {
    name: "Oceanears",
    line: "Underwater speakers and diver recall systems.",
    href: "https://oceanears.onrender.com",
    image: "/images/work/oceanears.webp",
  },
];

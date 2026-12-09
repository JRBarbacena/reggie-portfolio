export const projectsIntro = {
  title: "Selected projects",
  description: "A selection of web, native macOS, and hardware-focused prototypes, alongside our blockchain thesis work.",
  command: "ls projects",
};

export const projects = [
  {
    id: "flickseats",
    name: "FlickSeats",
    terminalName: "FlickSeats",
    type: "Interactive cinema-booking web prototype",
    description: "Explore a cinema and select seats through synchronized 2D and 3D views.",
    status: "Prototype · Simulated booking",
    note: "Checkout is a demonstration, with no real payment or reservation.",
    languages: "TypeScript",
    stack: [{ technologies: "React, Three.js, React Three Fiber, Vite" }],
    visual: "/images/projects/flickseats.svg",
    sources: [{ label: "FlickSeats source", href: "https://github.com/JRBarbacena/FlickSeats" }],
  },
  {
    id: "islet",
    name: "Islet",
    terminalName: "Islet",
    type: "Native macOS utility prototype",
    description: "A native macOS island utility.",
    status: "Prototype",
    languages: "Swift",
    stack: [{ technologies: "SwiftUI, AppKit" }],
    visual: "/images/projects/islet.svg",
  },
  {
    id: "snips-and-pics",
    name: "Snips&Pics",
    terminalName: "Snips&Pics",
    type: "Raspberry Pi photobooth",
    description: "A photobooth application with photo capture, filters, strip export, and local QR sharing.",
    status: "Software prototype",
    note: "Solo project. Hardware validation is not confirmed.",
    languages: "Python",
    stack: [{ technologies: "pygame, Pillow, OpenCV, Flask" }],
    visual: "/images/projects/snips-and-pics.svg",
    sources: [{ label: "Snips&Pics source", href: "https://github.com/JRBarbacena/snips-and-pics" }],
  },
  {
    id: "hybrid-transparency",
    name: "Hybrid Transparency: Open-Source ZK-SNARK Model",
    terminalName: "Hybrid Transparency",
    type: "Blockchain and zero-knowledge digital identity research prototype",
    description: "An academic simulation exploring digital identity and credential verification using zero-knowledge proofs and blockchain anchoring.",
    status: "Academic proof of concept",
    note: "Thesis by 4 Ninja Coders. Kakuho Wallet is my solo project and is related to the group implementation.",
    languages: "TypeScript, Solidity, Noir",
    stack: [
      { name: "Kakuho Wallet", technologies: "Next.js, Supabase, Hardhat, Noir" },
      { name: "Hybrid Transparency", technologies: "Next.js, React/Vite, Express, MongoDB, Hardhat/Ethereum, Noir/UltraHonk" },
    ],
    visual: "/images/projects/hybrid-transparency.svg",
    sources: [
      { label: "Kakuho Wallet source", href: "https://github.com/JRBarbacena/kakuho-wallet" },
      { label: "Hybrid Transparency source", href: "https://github.com/clemken234/Hybrid-Transparency" },
    ],
  },
];

export const projectNames = projects.map(({ terminalName }) => terminalName);

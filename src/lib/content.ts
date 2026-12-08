export const services = [
  { image: "/media/Windows server administration.jpg", imageAlt: "IT professional monitoring server systems", title: "System consultancy", text: "We turn early ideas into a concept, then into a plan your team can act on." },
  { image: "/media/Organized Blue-Cable Network Room.png", imageAlt: "Organised blue-cable network room", title: "Networking and structured cabling", text: "LAN designs shaped around your building and the way your staff work." },
  { image: "/media/PABX.jpg", imageAlt: "Office PABX telephone system", title: "PABX & Telephone Systems", text: "Supply, installation and support for PABX and telephone systems tailored to your organisation." },
  { image: "/media/UPS.png", imageAlt: "UPS backup power system", title: "UPS and UPS Batteries", text: "Backup power systems and replacement batteries to keep essential equipment running." },
  { image: "/media/Improve Office Security with Professional Camera Installation.jpg", imageAlt: "Technician installing a CCTV camera", title: "CCTV security engineering", text: "Camera systems that deter crime, protect people and record what happened." },
  { image: "/media/Why Every Modern Office Needs an Access Control System.jpg", imageAlt: "Employee using an office access control reader", title: "Access control", text: "Control who enters a building or system, and keep a record of it." },
  { image: "/media/What are IT-managed services_ A Complete Guide for Dubai Businesses.jpg", imageAlt: "Visual representation of managed IT support", title: "IT support services", text: "Engineers and technicians who stay until the problem is solved." },
  { image: "/media/Infrastructure.jpg", imageAlt: "Connected technology infrastructure for organisations", title: "Other Items", text: "We can source and supply additional technology products to suit your organisation's requirements." },
];

export type Product = {
  id: string;
  image: string;
  images: string[];
  imageAlt: string;
  category: string;
  title: string;
  text: string;
  details: string;
  priceGhs: number;
  priceConfirmed?: boolean;
  originalBackground?: boolean;
  photo?: boolean;
};

export const formatPrice = (priceGhs: number) => `GH₵${priceGhs.toLocaleString("en-GH")}`;

export const projects = [
  { client: "Tullow Oil, Accra", title: "Fibre and data network", scope: "Installation, management and termination of fibre and more than 1,800 data points." },
  { client: "Access Bank Ghana, Head Office", title: "Voice and data network", scope: "Cisco LAN products, servers, fibre, PABX telephony and data centre storage." },
  { client: "Assemblies of God, Ring Road Central", title: "New head office systems", scope: "LAN, Unifi communication, PABX system and CCTV installation." },
];

export const services = [
  { image: "/media/Windows server administration.jpg", imageAlt: "IT professional monitoring server systems", title: "System consultancy", text: "We turn early ideas into a concept, then into a plan your team can act on." },
  { image: "/media/157414949471464345.jpg", imageAlt: "Network and server infrastructure with cabling", title: "Networking and structured cabling", text: "LAN designs shaped around your building and the way your staff work." },
  { image: "/media/block validator.jpg", imageAlt: "Technician working on computer hardware", title: "PBX and telecommunications", text: "Supply and installation of IP PBX telephone systems and Unifi communication." },
  { image: "/media/Improve Office Security with Professional Camera Installation.jpg", imageAlt: "Technician installing a CCTV camera", title: "CCTV security engineering", text: "Camera systems that deter crime, protect people and record what happened." },
  { image: "/media/Why Every Modern Office Needs an Access Control System.jpg", imageAlt: "Employee using an office access control reader", title: "Access control", text: "Control who enters a building or system, and keep a record of it." },
  { image: "/media/What are IT-managed services_ A Complete Guide for Dubai Businesses.jpg", imageAlt: "Visual representation of managed IT support", title: "IT support services", text: "Engineers and technicians who stay until the problem is solved." },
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
  { client: "Assemblies of God, Ring Road Central", title: "New head office systems", scope: "LAN, Unifi communication, PBX system and CCTV installation." },
];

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

export function getProductImagePresentation(id: string) {
  return {
    originalBackground: id === "business-laptop" || id === "desktop-computer",
    photo: id === "network-equipment",
  };
}

export const products: Product[] = [
  { id: "business-laptop", image: "/media/Hp 1030g2 Elitebook.jpg", imageAlt: "HP EliteBook 1030 G2 laptop in an electronics store", originalBackground: true, category: "Computers", title: "Business laptops", text: "Portable business laptops for office productivity, remote work and staff mobility.", details: "Portable computers for office productivity, remote work and mobile teams. The pictured laptop is a visual example; exact make, model, condition and specifications depend on current stock. Contact us to confirm the configuration before ordering.", priceGhs: 3200 },
  { id: "desktop-computer", image: "/media/15 Best Desktop Computers in 2025 for All Users & Budgets (1).jpg", imageAlt: "Desktop computer and monitor in a home office", originalBackground: true, category: "Computers", title: "Desktop computers", text: "Desktop setups for fixed office workstations, shared spaces and everyday business tasks.", details: "Desktop computers for fixed office workstations and everyday business tasks. The displayed image is an example; components, included accessories and specifications vary by model. Ask us to confirm the available configuration.", priceGhs: 5900 },
  { id: "business-server", image: "/media/cutouts/server-cutout.png", imageAlt: "Business server", category: "IT infrastructure", title: "Servers", text: "Server hardware for business applications, shared resources and on-site infrastructure.", details: "Server hardware for business applications, shared resources and on-site infrastructure. The right server depends on your workloads and environment, so contact our team to discuss configuration, capacity and compatibility.", priceGhs: 18500 },
  { id: "office-printer", image: "/media/cutouts/printer-cutout.png", imageAlt: "Office printer", category: "Office essentials", title: "Printers & accessories", text: "Printers and everyday accessories for office documents and team workflows.", details: "Printing equipment and accessories for office documents and team workflows. Available functions, consumables and compatibility depend on the specific model. Contact us with your requirements so we can confirm suitable options.", priceGhs: 1450 },
  { id: "network-equipment", image: "/media/cutouts/networking-equipment-photo.png", imageAlt: "Network switches and cabling", photo: true, category: "Networking", title: "Routers & switches", text: "Routers, switches and network equipment to build or expand a business network.", details: "Network equipment for building or expanding a business network. Port counts, throughput, management features and compatibility vary by device. Contact us with your network requirements to confirm an appropriate model.", priceGhs: 1250 },
  { id: "cctv-equipment", image: "/media/cutouts/security-camera-cutout.png", imageAlt: "Security camera", category: "Security", title: "CCTV cameras & recorders", text: "Surveillance cameras and recording equipment for site monitoring and security systems.", details: "Surveillance cameras and recording equipment for site monitoring and security systems. Camera capabilities, recorder compatibility and storage options depend on the model and project. Ask us to confirm equipment for your site.", priceGhs: 1850 },
];

export const formatPrice = (priceGhs: number) => `GH₵${priceGhs.toLocaleString("en-GH")}`;

export const projects = [
  { client: "Tullow Oil, Accra", title: "Fibre and data network", scope: "Installation, management and termination of fibre and more than 1,800 data points." },
  { client: "Access Bank Ghana, Head Office", title: "Voice and data network", scope: "Cisco LAN products, servers, fibre, PABX telephony and data centre storage." },
  { client: "Assemblies of God, Ring Road Central", title: "New head office systems", scope: "LAN, Unifi communication, PBX system and CCTV installation." },
];

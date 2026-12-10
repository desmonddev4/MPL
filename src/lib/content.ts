export const services = [
  { image: "/media/consultancy.jpg", imageAlt: "Two professionals shaking hands during a consultancy meeting", title: "System Consultancy", text: "Consultancy service is an integral part of our business. Our advisory team helps clients to develop minute ideas into concept which eventually becomes a strategy adopted and incorporated into their work plan / operations. In the end, the ultimate goal which is job satisfaction is achieved" },
  { image: "/media/WhatsApp Image 2026-12-10 at 12.23.20 PM.jpeg", imageAlt: "Network infrastructure rack with blue cabling and switches", title: "Network Infrastructure", text: "Based on data available we help clients by developing various network design operation to suit the architectural design of their offices and the nature of work they do. The data available also informs the choice of Network accessories that would provide optimum performance for the client." },
  { image: "/media/PABX.jpg", imageAlt: "Office PABX telephone system", title: "PABX & Telephone Systems", text: "Supply, Install and Support Services for PABX and Telephone Systems tailored to your organisation" },
  { image: "/media/UPS.png", imageAlt: "UPS backup power system", title: "UPS And UPS Batteries", text: "Backup power systems and replacement batteries to keep essential equipment running." },
  { image: "/media/Improve Office Security with Professional Camera Installation.jpg", imageAlt: "Technician installing a CCTV camera", title: "CCTV Security Engineering", text: "The concept of CCTV is to provide a security plus situation where the service has been provided. It makes potential offenders aware that there is a possibility of a camera capturing their actions in places where surveillance cameras are installed is quite high" },
  { image: "/media/Why Every Modern Office Needs an Access Control System.jpg", imageAlt: "Employee using an office access control reader", title: "Access Control", text: "Access control is the mechanism limiting access to resources based on user’s identification and their membership in various predefined groups; in effect access control ensures that resources are only granted to users who are entitled to them." },
  { image: "/media/What are IT-managed services_ A Complete Guide for Dubai Businesses.jpg", imageAlt: "Visual representation of managed IT support", title: "IT Support Services", text: "Our dedicated team supports organisations with IT and telecommunications challenges." },
  { image: "/media/others.jpg", imageAlt: "Technician repairing an electronic circuit board", title: "Other Items", text: "We supply computer hardware, peripherals and accessories, and provide Unifi communication and DSTV installation." },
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
  { title: "Fibre and data network", scope: "Installation, management and termination of fibre and more than 1,800 data points." },
  { title: "Voice and data network", scope: "Cisco LAN products, servers, fibre, PABX telephony and data centre storage." },
  { title: "New head office systems", scope: "LAN, Unifi communication, PABX system and CCTV installation." },
];

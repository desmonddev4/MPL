export const services = [
  { image: "/media/Windows server administration.jpg", imageAlt: "IT professional monitoring server systems", title: "System Consultancy", text: "Our advisory team helps turn your ideas into concepts and practical strategies for your work plan and operations." },
  { image: "/media/Organized Blue-Cable Network Room.png", imageAlt: "Organised blue-cable network room", title: "Networking And Structured Cabling", text: "We design LANs to suit your office layout and the way you work, selecting network accessories for reliable performance." },
  { image: "/media/PABX.jpg", imageAlt: "Office PABX telephone system", title: "PABX & Telephone Systems", text: "Supply, Install and Support Services for PABX and Telephone Systems tailored to your organisation" },
  { image: "/media/UPS.png", imageAlt: "UPS backup power system", title: "UPS And UPS Batteries", text: "Backup power systems and replacement batteries to keep essential equipment running." },
  { image: "/media/Improve Office Security with Professional Camera Installation.jpg", imageAlt: "Technician installing a CCTV camera", title: "CCTV Security Engineering", text: "The concept of CCTV is to provide a security plus situation where the service has been provided. It makes potential offenders aware that there is a possibility of a camera capturing their actions in places where surveillance cameras are installed is quite high. Both hardened criminals and infants’ offenders get cautious thereby enhancing security. In short, the principle is to prevent Crimes, Preserve the peace and Apprehend Criminals." },
  { image: "/media/Why Every Modern Office Needs an Access Control System.jpg", imageAlt: "Employee using an office access control reader", title: "Access Control", text: "We help protect physical and digital resources by limiting access to authorised users based on their identity and permissions." },
  { image: "/media/What are IT-managed services_ A Complete Guide for Dubai Businesses.jpg", imageAlt: "Visual representation of managed IT support", title: "IT Support Services", text: "Our dedicated team supports organisations with IT and telecommunications challenges." },
  { image: "/media/Infrastructure.jpg", imageAlt: "Connected technology infrastructure for organisations", title: "Other Items", text: "We supply computer hardware, peripherals and accessories, and provide Unifi communication and DSTV installation." },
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

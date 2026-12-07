insert into public.products
  (id, slug, title, category, description, details, price_ghs, image_url, image_alt, active, price_confirmed)
values
  ('business-laptop', 'business-laptop', 'Business laptops', 'Computers',
   'Portable business laptops for office productivity, remote work and staff mobility.',
   'Portable computers for office productivity, remote work and mobile teams. The pictured laptop is a visual example; exact make, model, condition and specifications depend on current stock. Contact us to confirm the configuration before ordering.',
   3200, '/media/Hp 1030g2 Elitebook.jpg', 'HP EliteBook 1030 G2 laptop in an electronics store', true, false),
  ('desktop-computer', 'desktop-computer', 'Desktop computers', 'Computers',
   'Desktop setups for fixed office workstations, shared spaces and everyday business tasks.',
   'Desktop computers for fixed office workstations and everyday business tasks. The displayed image is an example; components, included accessories and specifications vary by model. Ask us to confirm the available configuration.',
   5900, '/media/15 Best Desktop Computers in 2025 for All Users & Budgets (1).jpg', 'Desktop computer and monitor in a home office', true, false),
  ('business-server', 'business-server', 'Servers', 'IT infrastructure',
   'Server hardware for business applications, shared resources and on-site infrastructure.',
   'Server hardware for business applications, shared resources and on-site infrastructure. The right server depends on your workloads and environment, so contact our team to discuss configuration, capacity and compatibility.',
   18500, '/media/cutouts/server-cutout.png', 'Business server', true, false),
  ('office-printer', 'office-printer', 'Printers & accessories', 'Office essentials',
   'Printers and everyday accessories for office documents and team workflows.',
   'Printing equipment and accessories for office documents and team workflows. Available functions, consumables and compatibility depend on the specific model. Contact us with your requirements so we can confirm suitable options.',
   1450, '/media/cutouts/printer-cutout.png', 'Office printer', true, false),
  ('network-equipment', 'network-equipment', 'Routers & switches', 'Networking',
   'Routers, switches and network equipment to build or expand a business network.',
   'Network equipment for building or expanding a business network. Port counts, throughput, management features and compatibility vary by device. Contact us with your network requirements to confirm an appropriate model.',
   1250, '/media/cutouts/networking-equipment-photo.png', 'Network switches and cabling', true, false),
  ('cctv-equipment', 'cctv-equipment', 'CCTV cameras & recorders', 'Security',
   'Surveillance cameras and recording equipment for site monitoring and security systems.',
   'Surveillance cameras and recording equipment for site monitoring and security systems. Camera capabilities, recorder compatibility and storage options depend on the model and project. Ask us to confirm equipment for your site.',
   1850, '/media/cutouts/security-camera-cutout.png', 'Security camera', true, false)
on conflict (id) do nothing;

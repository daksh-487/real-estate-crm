import { PrismaClient, Role, LeadSource, LeadStatus, PropertyType, PropertySubtype, PropertyStatus, DealStage, ActivityType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding PropCRM with realistic Indian real estate data...\n');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.property.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();

  const hash = await bcrypt.hash('password123', 10);

  // ─── 1. USERS (5 agents + 1 admin + 1 manager) ───
  const admin = await prisma.user.create({
    data: { name: 'Rajesh Sharma', email: 'admin@propcrm.in', passwordHash: hash, role: Role.ADMIN }
  });
  const manager = await prisma.user.create({
    data: { name: 'Priya Mehta', email: 'priya@propcrm.in', passwordHash: hash, role: Role.MANAGER }
  });
  const agents = await Promise.all([
    prisma.user.create({ data: { name: 'Amit Patel', email: 'amit@propcrm.in', passwordHash: hash, role: Role.AGENT } }),
    prisma.user.create({ data: { name: 'Sneha Reddy', email: 'sneha@propcrm.in', passwordHash: hash, role: Role.AGENT } }),
    prisma.user.create({ data: { name: 'Vikram Singh', email: 'vikram@propcrm.in', passwordHash: hash, role: Role.AGENT } }),
    prisma.user.create({ data: { name: 'Neha Gupta', email: 'neha@propcrm.in', passwordHash: hash, role: Role.AGENT } }),
    prisma.user.create({ data: { name: 'Arjun Nair', email: 'arjun@propcrm.in', passwordHash: hash, role: Role.AGENT } }),
  ]);
  console.log(`✅ Created ${agents.length + 2} users (1 admin, 1 manager, ${agents.length} agents)`);

  // ─── 2. CLIENTS ───
  const clients = await Promise.all([
    prisma.client.create({ data: { name: 'Suresh Iyer', email: 'suresh.iyer@gmail.com', phone: '+91 99876 54321' } }),
    prisma.client.create({ data: { name: 'Anita Deshmukh', email: 'anita.d@yahoo.com', phone: '+91 98765 12340' } }),
    prisma.client.create({ data: { name: 'Kunal Kapoor', email: 'kunal.k@outlook.com', phone: '+91 87654 98765' } }),
    prisma.client.create({ data: { name: 'Meera Joshi', email: 'meera.joshi@gmail.com', phone: '+91 76543 21098' } }),
    prisma.client.create({ data: { name: 'Rahul Verma', email: 'rahul.v@gmail.com', phone: '+91 99012 34567' } }),
    prisma.client.create({ data: { name: 'Deepa Kulkarni', email: 'deepa.k@hotmail.com', phone: '+91 88901 23456' } }),
    prisma.client.create({ data: { name: 'Sanjay Bhatia', email: 'sanjay.b@gmail.com', phone: '+91 77890 12345' } }),
    prisma.client.create({ data: { name: 'Pooja Agarwal', email: 'pooja.ag@yahoo.com', phone: '+91 92345 67890' } }),
  ]);
  console.log(`✅ Created ${clients.length} clients`);

  // ─── 3. PROPERTIES (15 — Mumbai, Pune, Bangalore) ───
  const properties = await Promise.all([
    // Mumbai
    prisma.property.create({ data: { title: 'Sea-View 3BHK Apartment, Worli', description: 'Luxury apartment with panoramic Arabian Sea views. Premium fittings throughout.', price: 45000000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.APARTMENT, status: PropertyStatus.AVAILABLE, bedrooms: 3, bathrooms: 3, area: 1800, address: 'Worli Sea Face, Worli', city: 'Mumbai', pincode: '400018', amenities: ['Swimming Pool', 'Gym', 'Parking', 'Club House', 'Security'], listedByAgentId: agents[0].id } }),
    prisma.property.create({ data: { title: 'Premium Office Space, BKC', description: 'Grade A commercial space in Bandra Kurla Complex with excellent connectivity.', price: 75000000, type: PropertyType.COMMERCIAL, subtype: PropertySubtype.OFFICE, status: PropertyStatus.AVAILABLE, area: 3500, address: 'G Block, Bandra Kurla Complex', city: 'Mumbai', pincode: '400051', amenities: ['24/7 Power', 'Parking', 'Fire Safety', 'Conference Room'], listedByAgentId: agents[1].id } }),
    prisma.property.create({ data: { title: '4BHK Villa, Juhu', description: 'Spacious independent villa near Juhu Beach with private garden and pool.', price: 120000000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.VILLA, status: PropertyStatus.UNDER_NEGOTIATION, bedrooms: 4, bathrooms: 4, area: 4500, address: 'Juhu Tara Road, Juhu', city: 'Mumbai', pincode: '400049', amenities: ['Private Pool', 'Garden', 'Staff Quarters', 'Parking'], listedByAgentId: agents[0].id } }),
    prisma.property.create({ data: { title: '2BHK Flat, Andheri West', description: 'Well-connected apartment near metro station, ideal for families.', price: 18500000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.APARTMENT, status: PropertyStatus.AVAILABLE, bedrooms: 2, bathrooms: 2, area: 950, address: 'Lokhandwala Complex, Andheri West', city: 'Mumbai', pincode: '400053', amenities: ['Gym', 'Parking', 'Playground'], listedByAgentId: agents[2].id } }),
    prisma.property.create({ data: { title: 'Retail Shop, Lower Parel', description: 'Prime retail space in a high-footfall commercial complex.', price: 32000000, type: PropertyType.COMMERCIAL, subtype: PropertySubtype.SHOP, status: PropertyStatus.SOLD, area: 800, address: 'Phoenix Mills Compound, Lower Parel', city: 'Mumbai', pincode: '400013', amenities: ['Parking', 'Security', 'Power Backup'], listedByAgentId: agents[1].id } }),

    // Pune
    prisma.property.create({ data: { title: '3BHK Apartment, Koregaon Park', description: 'Modern apartment in Pune\'s most sought-after locality with rooftop amenities.', price: 22000000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.APARTMENT, status: PropertyStatus.AVAILABLE, bedrooms: 3, bathrooms: 2, area: 1650, address: 'Lane 7, Koregaon Park', city: 'Pune', pincode: '411001', amenities: ['Rooftop Pool', 'Gym', 'Clubhouse', 'EV Charging'], listedByAgentId: agents[3].id } }),
    prisma.property.create({ data: { title: 'IT Park Office, Hinjewadi', description: 'Ready-to-move office space in Phase 1 IT Park with all amenities.', price: 15000000, type: PropertyType.COMMERCIAL, subtype: PropertySubtype.OFFICE, status: PropertyStatus.AVAILABLE, area: 2000, address: 'Phase 1, Hinjewadi IT Park', city: 'Pune', pincode: '411057', amenities: ['Cafeteria', 'Parking', 'AC', 'Generator'], listedByAgentId: agents[3].id } }),
    prisma.property.create({ data: { title: 'Premium Plot, Wakad', description: 'Residential plot in gated community with ready infrastructure.', price: 8500000, type: PropertyType.LAND, subtype: PropertySubtype.PLOT, status: PropertyStatus.AVAILABLE, area: 2400, address: 'Wakad-Hinjewadi Road, Wakad', city: 'Pune', pincode: '411057', amenities: ['Gated Community', 'Club House', '24x7 Security'], listedByAgentId: agents[4].id } }),
    prisma.property.create({ data: { title: 'Row House, Baner', description: 'Elegant 3-storey row house with terrace garden and private parking.', price: 35000000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.HOUSE, status: PropertyStatus.UNDER_NEGOTIATION, bedrooms: 4, bathrooms: 3, area: 2800, address: 'Baner-Pashan Link Road, Baner', city: 'Pune', pincode: '411045', amenities: ['Terrace Garden', 'Private Parking', 'Modular Kitchen'], listedByAgentId: agents[4].id } }),
    prisma.property.create({ data: { title: '1BHK Starter Home, Kharadi', description: 'Affordable 1BHK for young professionals near EON IT Park.', price: 5500000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.APARTMENT, status: PropertyStatus.AVAILABLE, bedrooms: 1, bathrooms: 1, area: 550, address: 'Kharadi Bypass Road', city: 'Pune', pincode: '411014', amenities: ['Gym', 'Children Play Area', 'Security'], listedByAgentId: agents[2].id } }),

    // Bangalore
    prisma.property.create({ data: { title: 'Tech Park Office, Whitefield', description: 'Premium office space in ITPL area, ideal for startups and mid-size companies.', price: 28000000, type: PropertyType.COMMERCIAL, subtype: PropertySubtype.OFFICE, status: PropertyStatus.AVAILABLE, area: 3000, address: 'ITPL Main Road, Whitefield', city: 'Bangalore', pincode: '560066', amenities: ['Cafeteria', 'Meeting Rooms', '24x7 Access', 'Parking'], listedByAgentId: agents[0].id } }),
    prisma.property.create({ data: { title: '3BHK Villa, Sarjapur Road', description: 'Gated community villa with world-class amenities near Wipro campus.', price: 42000000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.VILLA, status: PropertyStatus.AVAILABLE, bedrooms: 3, bathrooms: 3, area: 2400, address: 'Sarjapur Outer Ring Road', city: 'Bangalore', pincode: '560035', amenities: ['Clubhouse', 'Swimming Pool', 'Tennis Court', 'Jogging Track'], listedByAgentId: agents[1].id } }),
    prisma.property.create({ data: { title: '2BHK Apartment, Indiranagar', description: 'Trendy apartment in Bangalore\'s vibrant Indiranagar neighborhood.', price: 16000000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.APARTMENT, status: PropertyStatus.SOLD, bedrooms: 2, bathrooms: 2, area: 1100, address: '100 Feet Road, Indiranagar', city: 'Bangalore', pincode: '560038', amenities: ['Security', 'Power Backup', 'Parking'], listedByAgentId: agents[2].id } }),
    prisma.property.create({ data: { title: 'Warehouse, Electronic City', description: 'Large warehouse space with loading docks, ideal for logistics companies.', price: 55000000, type: PropertyType.INDUSTRIAL, subtype: PropertySubtype.WAREHOUSE, status: PropertyStatus.AVAILABLE, area: 15000, address: 'Phase 2, Electronic City', city: 'Bangalore', pincode: '560100', amenities: ['Loading Docks', '24x7 Security', 'Fire Safety'], listedByAgentId: agents[4].id } }),
    prisma.property.create({ data: { title: 'Penthouse, MG Road', description: 'Ultra-luxury penthouse with 360-degree city views and private elevator.', price: 95000000, type: PropertyType.RESIDENTIAL, subtype: PropertySubtype.APARTMENT, status: PropertyStatus.AVAILABLE, bedrooms: 5, bathrooms: 5, area: 5000, address: 'MG Road Central', city: 'Bangalore', pincode: '560001', amenities: ['Private Elevator', 'Jacuzzi', 'Home Theater', 'Smart Home'], listedByAgentId: agents[3].id } }),
  ]);
  console.log(`✅ Created ${properties.length} properties across Mumbai, Pune & Bangalore`);

  // ─── 4. LEADS (20) ───
  const leadNames = [
    { name: 'Aditya Chopra', email: 'aditya.c@gmail.com', phone: '+91 99001 22334', source: LeadSource.WEBSITE, status: LeadStatus.NEW },
    { name: 'Kavitha Nair', email: 'kavitha.n@yahoo.com', phone: '+91 88002 33445', source: LeadSource.REFERRAL, status: LeadStatus.CONTACTED },
    { name: 'Rohit Malhotra', email: 'rohit.m@outlook.com', phone: '+91 77003 44556', source: LeadSource.AD, status: LeadStatus.QUALIFIED },
    { name: 'Swati Pandey', email: 'swati.p@gmail.com', phone: '+91 66004 55667', source: LeadSource.WALK_IN, status: LeadStatus.NEGOTIATING },
    { name: 'Manoj Kumar', email: 'manoj.k@gmail.com', phone: '+91 55005 66778', source: LeadSource.CALL, status: LeadStatus.CLOSED },
    { name: 'Divya Rajan', email: 'divya.r@yahoo.com', phone: '+91 99006 77889', source: LeadSource.WEBSITE, status: LeadStatus.NEW },
    { name: 'Prakash Rao', email: 'prakash.rao@gmail.com', phone: '+91 88007 88990', source: LeadSource.AD, status: LeadStatus.CONTACTED },
    { name: 'Rekha Saxena', email: 'rekha.s@hotmail.com', phone: '+91 77008 99001', source: LeadSource.REFERRAL, status: LeadStatus.QUALIFIED },
    { name: 'Vinod Thakur', email: 'vinod.t@gmail.com', phone: '+91 66009 10112', source: LeadSource.WEBSITE, status: LeadStatus.NEW },
    { name: 'Lakshmi Menon', email: 'lakshmi.m@gmail.com', phone: '+91 55010 21223', source: LeadSource.WALK_IN, status: LeadStatus.CONTACTED },
    { name: 'Harish Chadha', email: 'harish.c@outlook.com', phone: '+91 99011 32334', source: LeadSource.CALL, status: LeadStatus.NEGOTIATING },
    { name: 'Sunita Devi', email: 'sunita.d@yahoo.com', phone: '+91 88012 43445', source: LeadSource.AD, status: LeadStatus.NEW },
    { name: 'Gaurav Mishra', email: 'gaurav.m@gmail.com', phone: '+91 77013 54556', source: LeadSource.REFERRAL, status: LeadStatus.QUALIFIED },
    { name: 'Nandini Hegde', email: 'nandini.h@gmail.com', phone: '+91 66014 65667', source: LeadSource.WEBSITE, status: LeadStatus.CONTACTED },
    { name: 'Rajiv Sinha', email: 'rajiv.s@outlook.com', phone: '+91 55015 76778', source: LeadSource.WALK_IN, status: LeadStatus.NEW },
    { name: 'Pallavi Shah', email: 'pallavi.shah@gmail.com', phone: '+91 99016 87889', source: LeadSource.AD, status: LeadStatus.LOST },
    { name: 'Kiran Bose', email: 'kiran.b@yahoo.com', phone: '+91 88017 98990', source: LeadSource.REFERRAL, status: LeadStatus.CLOSED },
    { name: 'Siddharth Jain', email: 'sid.jain@gmail.com', phone: '+91 77018 09101', source: LeadSource.CALL, status: LeadStatus.NEGOTIATING },
    { name: 'Anjali Tiwari', email: 'anjali.t@hotmail.com', phone: '+91 66019 10212', source: LeadSource.WEBSITE, status: LeadStatus.NEW },
    { name: 'Ashok Pillai', email: 'ashok.p@gmail.com', phone: '+91 55020 21323', source: LeadSource.REFERRAL, status: LeadStatus.CONTACTED },
  ];

  const leads = await Promise.all(
    leadNames.map((l, i) =>
      prisma.lead.create({
        data: {
          ...l,
          budgetMin: [5000000, 10000000, 20000000, 50000000][i % 4],
          budgetMax: [15000000, 30000000, 60000000, 150000000][i % 4],
          propertyType: [PropertyType.RESIDENTIAL, PropertyType.COMMERCIAL, PropertyType.RESIDENTIAL, PropertyType.LAND][i % 4],
          assignedAgentId: agents[i % agents.length].id,
          notes: `Interested in ${['Mumbai', 'Pune', 'Bangalore'][i % 3]} properties.`,
        },
      })
    )
  );
  console.log(`✅ Created ${leads.length} leads`);

  // ─── 5. DEALS (10 in various stages) ───
  const dealData = [
    { title: 'Worli Sea-View Apartment Deal', value: 45000000, stage: DealStage.CLOSED, propIdx: 0, clientIdx: 0, agentIdx: 0, pct: 2 },
    { title: 'BKC Office Lease Negotiation', value: 75000000, stage: DealStage.NEGOTIATION, propIdx: 1, clientIdx: 1, agentIdx: 1, pct: 1.5 },
    { title: 'Juhu Villa Premium Deal', value: 120000000, stage: DealStage.SITE_VISIT, propIdx: 2, clientIdx: 2, agentIdx: 0, pct: 2 },
    { title: 'Koregaon Park 3BHK Sale', value: 22000000, stage: DealStage.AGREEMENT, propIdx: 5, clientIdx: 3, agentIdx: 3, pct: 2 },
    { title: 'Hinjewadi IT Office Deal', value: 15000000, stage: DealStage.REGISTRATION, propIdx: 6, clientIdx: 4, agentIdx: 3, pct: 1.5 },
    { title: 'Indiranagar Apartment Sale', value: 16000000, stage: DealStage.CLOSED, propIdx: 12, clientIdx: 5, agentIdx: 2, pct: 2 },
    { title: 'Whitefield Tech Park Lease', value: 28000000, stage: DealStage.INQUIRY, propIdx: 10, clientIdx: 6, agentIdx: 0, pct: 1.5 },
    { title: 'Baner Row House Deal', value: 35000000, stage: DealStage.NEGOTIATION, propIdx: 8, clientIdx: 7, agentIdx: 4, pct: 2 },
    { title: 'Lower Parel Retail Shop', value: 32000000, stage: DealStage.CLOSED, propIdx: 4, clientIdx: 1, agentIdx: 1, pct: 2 },
    { title: 'MG Road Penthouse Premium', value: 95000000, stage: DealStage.SITE_VISIT, propIdx: 14, clientIdx: 2, agentIdx: 3, pct: 2 },
  ];

  const deals = await Promise.all(
    dealData.map(d =>
      prisma.deal.create({
        data: {
          title: d.title,
          dealValue: d.value,
          stage: d.stage,
          commissionPercent: d.pct,
          commissionAmount: (d.value * d.pct) / 100,
          propertyId: properties[d.propIdx].id,
          clientId: clients[d.clientIdx].id,
          agentId: agents[d.agentIdx].id,
          actualCloseDate: d.stage === DealStage.CLOSED ? new Date() : null,
          expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      })
    )
  );
  console.log(`✅ Created ${deals.length} deals in various stages`);

  // ─── 6. ACTIVITIES & FOLLOW-UPS ───
  const now = new Date();
  for (let i = 0; i < agents.length; i++) {
    // Past activities
    await prisma.activity.create({ data: { type: ActivityType.CALL, notes: `Called lead ${leads[i * 2].name} to discuss requirements`, userId: agents[i].id, relatedEntityType: 'LEAD', relatedEntityId: leads[i * 2].id, createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) } });
    await prisma.activity.create({ data: { type: ActivityType.MEETING, notes: `Site visit scheduled for ${properties[i].title}`, userId: agents[i].id, relatedEntityType: 'DEAL', relatedEntityId: deals[i].id, createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) } });
    // Today follow-up
    await prisma.activity.create({ data: { type: ActivityType.CALL, notes: `Follow-up call with ${leads[i * 2 + 1].name}`, userId: agents[i].id, relatedEntityType: 'LEAD', relatedEntityId: leads[i * 2 + 1].id, scheduledAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0) } });
    // Future follow-up
    await prisma.activity.create({ data: { type: ActivityType.MEETING, notes: `Property tour for ${properties[i + 5].title}`, userId: agents[i].id, relatedEntityType: 'DEAL', relatedEntityId: deals[Math.min(i, deals.length - 1)].id, scheduledAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) } });
    // Overdue follow-up
    await prisma.activity.create({ data: { type: ActivityType.EMAIL, notes: `Send proposal to ${clients[i].name}`, userId: agents[i].id, relatedEntityType: 'DEAL', relatedEntityId: deals[Math.min(i, deals.length - 1)].id, scheduledAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) } });
  }
  console.log(`✅ Created ${agents.length * 5} activities & follow-ups`);

  // ─── 7. NOTIFICATIONS ───
  for (const agent of agents) {
    await prisma.notification.create({ data: { message: `Welcome to PropCRM! You have been added as an Agent.`, userId: agent.id } });
    await prisma.notification.create({ data: { message: `New lead has been assigned to you. Check your dashboard.`, userId: agent.id } });
    await prisma.notification.create({ data: { message: `Deal stage updated. Review the latest changes.`, userId: agent.id, isRead: true } });
  }
  console.log(`✅ Created ${agents.length * 3} notifications`);

  console.log('\n🎉 Seed complete! Login credentials:');
  console.log('   Admin:   admin@propcrm.in / password123');
  console.log('   Manager: priya@propcrm.in / password123');
  console.log('   Agents:  amit@propcrm.in, sneha@propcrm.in, vikram@propcrm.in, neha@propcrm.in, arjun@propcrm.in / password123');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

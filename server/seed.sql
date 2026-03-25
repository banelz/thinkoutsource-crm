-- ThinkOutsource BPO CRM - Seed Data
-- Passwords are all hashed versions; admin=Admin@123, agents=Agent@123

USE thinkoutsource_crm;

-- Clear existing data (order matters due to FK constraints)
DELETE FROM call_logs;
DELETE FROM notes;
DELETE FROM agent_targets;
DELETE FROM leads;
DELETE FROM users;

-- Reset auto-increment
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE leads AUTO_INCREMENT = 1;
ALTER TABLE notes AUTO_INCREMENT = 1;
ALTER TABLE call_logs AUTO_INCREMENT = 1;
ALTER TABLE agent_targets AUTO_INCREMENT = 1;

-- Users: 1 admin, 5 agents
-- Passwords are bcrypt hashes; admin=Admin@123, agents=Agent@123
INSERT INTO users (name, email, password_hash, role, department, phone) VALUES
('Admin User', 'admin@thinkoutsource.co.za', '$2b$10$wtCfrECS8F.rjsufmgPxSe32cPlgKZ0vCI8VszIqy7G29J4iNgioy', 'admin', 'Management', '+27 11 000 0001'),
('Sarah Jenkins', 'sarah@thinkoutsource.co.za', '$2b$10$wtCfrECS8F.rjsufmgPxSe32cPlgKZ0vCI8VszIqy7G29J4iNgioy', 'agent', 'Customer Support', '+27 11 000 0002'),
('Michael Khumalo', 'michael@thinkoutsource.co.za', '$2b$10$wtCfrECS8F.rjsufmgPxSe32cPlgKZ0vCI8VszIqy7G29J4iNgioy', 'agent', 'Lead Generation', '+27 11 000 0003'),
('Elena Van der Merwe', 'elena@thinkoutsource.co.za', '$2b$10$wtCfrECS8F.rjsufmgPxSe32cPlgKZ0vCI8VszIqy7G29J4iNgioy', 'agent', 'Back-Office', '+27 11 000 0004'),
('Marcus Thorne', 'marcus@thinkoutsource.co.za', '$2b$10$wtCfrECS8F.rjsufmgPxSe32cPlgKZ0vCI8VszIqy7G29J4iNgioy', 'agent', 'Enterprise Sales', '+27 11 000 0005'),
('Amara Nkosi', 'amara@thinkoutsource.co.za', '$2b$10$wtCfrECS8F.rjsufmgPxSe32cPlgKZ0vCI8VszIqy7G29J4iNgioy', 'agent', 'Customer Support', '+27 11 000 0006');

-- Agent targets for current month
INSERT INTO agent_targets (agent_id, month, calls_target, conversions_target) VALUES
(2, '2026-02', 200, 20),
(3, '2026-02', 180, 18),
(4, '2026-02', 160, 15),
(5, '2026-02', 220, 25),
(6, '2026-02', 190, 19);

-- Leads assigned to various agents
INSERT INTO leads (name, company, email, phone, location, campaign, status, priority, score, value, assigned_to, created_by) VALUES
('Jonathan Sterling', 'Cloud Systems Inc.', 'j.sterling@cloudsystems.com', '+44 20 7946 0001', 'London, United Kingdom', 'UK Enterprise Solutions', 'qualified', 'high', 92, 'R185,000', 2, 1),
('Priya Naidoo', 'Synergy Tech', 'p.naidoo@synergy.co.za', '+27 21 456 7890', 'Cape Town, South Africa', 'SA SMB Campaign', 'contacted', 'medium', 74, 'R45,000', 2, 1),
('Willem Botha', 'Retail Nexus', 'w.botha@retailnexus.co.za', '+27 11 789 0123', 'Johannesburg, South Africa', 'JHB Retail Drive', 'new', 'high', 88, 'R120,000', 3, 1),
('Fatima Patel', 'Legal Hub', 'f.patel@legalhub.co.za', '+27 31 234 5678', 'Durban, South Africa', 'Professional Services', 'follow-up', 'medium', 61, 'R55,000', 3, 1),
('James McNally', 'Atlantic Exports', 'j.mcnally@atlanticexports.com', '+353 1 234 5678', 'Dublin, Ireland', 'European Expansion', 'proposal', 'high', 95, 'R340,000', 4, 1),
('Thandiwe Mthembu', 'Mining Corp SA', 't.mthembu@miningcorpsa.co.za', '+27 13 456 7890', 'Witbank, South Africa', 'Mining Sector Outreach', 'new', 'low', 42, 'R25,000', 4, 1),
('Carlos Rodrigues', 'Iberian Finance', 'c.rodrigues@iberianfin.com', '+351 21 234 5678', 'Lisbon, Portugal', 'European Expansion', 'converted', 'high', 98, 'R280,000', 5, 1),
('Amahle Dlamini', 'Dlamini Holdings', 'a.dlamini@dlaminiholdings.co.za', '+27 82 345 6789', 'Pretoria, South Africa', 'SA SMB Campaign', 'qualified', 'medium', 70, 'R65,000', 5, 1),
('Sophie Laurent', 'Paris Ventures', 's.laurent@parisventures.fr', '+33 1 23 45 67 89', 'Paris, France', 'European Expansion', 'contacted', 'high', 85, 'R195,000', 6, 1),
('Bongani Zulu', 'Zulu Constructions', 'b.zulu@zuluconstruct.co.za', '+27 34 567 8901', 'Durban, South Africa', 'SA Construction Drive', 'new', 'medium', 55, 'R38,000', 6, 1),
('Emma Thompson', 'British Telecom Services', 'e.thompson@bts.co.uk', '+44 161 234 5678', 'Manchester, United Kingdom', 'UK Enterprise Solutions', 'follow-up', 'high', 79, 'R220,000', 2, 1),
('Sipho Mahlangu', 'Mahlangu Group', 's.mahlangu@mahlangu.co.za', '+27 11 890 1234', 'Johannesburg, South Africa', 'JHB Retail Drive', 'proposal', 'medium', 66, 'R78,000', 3, 1),
('Lena Becker', 'Becker Logistics', 'l.becker@beckerlog.de', '+49 30 1234 5678', 'Berlin, Germany', 'European Expansion', 'qualified', 'high', 91, 'R310,000', 4, 1),
('Ravi Govender', 'Govender IT', 'r.govender@govenderit.co.za', '+27 31 789 0123', 'Durban, South Africa', 'Professional Services', 'lost', 'low', 28, 'R15,000', 5, 1),
('Nina Botha', 'Luxury Living SA', 'n.botha@luxuryliving.co.za', '+27 21 890 1234', 'Cape Town, South Africa', 'Premium Property', 'new', 'high', 83, 'R450,000', 6, 1),
('Olusegun Adeyemi', 'Lagos Connect', 'o.adeyemi@lagosconnect.ng', '+234 1 234 5678', 'Lagos, Nigeria', 'West Africa Expansion', 'contacted', 'medium', 58, 'R95,000', 2, 1),
('Yuki Tanaka', 'Tanaka Electronics', 'y.tanaka@tanaka-elec.jp', '+81 3 1234 5678', 'Tokyo, Japan', 'Asia Pacific Drive', 'new', 'low', 40, 'R60,000', 3, 1),
('Ayesha Khan', 'Khan Pharmaceuticals', 'a.khan@khanpharma.pk', '+92 21 234 5678', 'Karachi, Pakistan', 'MENA Expansion', 'qualified', 'medium', 72, 'R85,000', 4, 1),
('David Mukherjee', 'Calcutta Commerce', 'd.mukherjee@calcuttacommerce.in', '+91 33 234 5678', 'Kolkata, India', 'Asia Pacific Drive', 'follow-up', 'medium', 64, 'R48,000', 5, 1),
('Zanele Mokoena', 'Mokoena Marketing', 'z.mokoena@mokoenamktg.co.za', '+27 78 456 7890', 'Johannesburg, South Africa', 'SA SMB Campaign', 'new', 'high', 80, 'R70,000', 6, 1);

-- Notes for some leads
INSERT INTO notes (lead_id, author_id, content) VALUES
(1, 2, 'Initial contact made. Very interested in our enterprise BPO package. Requested detailed proposal by end of week.'),
(1, 2, 'Sent proposal document. Awaiting response. Mentioned budget approval needed from their CFO.'),
(2, 2, 'Left voicemail. Will follow up again Thursday.'),
(3, 3, 'Strong lead. They are currently using a competitor and want to switch. Scheduling demo call.'),
(5, 4, 'Proposal submitted. They seemed very excited. Timeline is Q2 2026.'),
(7, 5, 'Deal closed! Contract signed for 12-month BPO service package. Handover to operations team.'),
(8, 5, 'Great call. They want to pilot with 2 agents first before full rollout.'),
(13, 4, 'Extremely qualified lead. Decision maker is the CEO - Lena Becker herself. Big opportunity.');

-- Call logs for the past month
INSERT INTO call_logs (lead_id, agent_id, duration_secs, outcome, notes, called_at) VALUES
(1, 2, 425, 'answered', 'Discussed enterprise package', '2026-02-03 09:12:00'),
(2, 2, 45, 'voicemail', NULL, '2026-02-04 10:30:00'),
(11, 2, 312, 'follow-up', 'Great conversation, needs internal approval', '2026-02-05 11:00:00'),
(16, 2, 180, 'answered', 'Sending brochure', '2026-02-06 14:20:00'),
(1, 2, 540, 'answered', 'Reviewed proposal in detail', '2026-02-10 09:00:00'),
(3, 3, 267, 'answered', 'Interested, scheduling demo', '2026-02-03 10:15:00'),
(4, 3, 0, 'no-answer', NULL, '2026-02-04 11:30:00'),
(12, 3, 198, 'follow-up', 'Price negotiation ongoing', '2026-02-05 14:00:00'),
(4, 3, 312, 'answered', 'Rescheduled follow-up', '2026-02-07 09:45:00'),
(17, 3, 60, 'no-answer', NULL, '2026-02-08 10:00:00'),
(5, 4, 680, 'answered', 'Full proposal walkthrough', '2026-02-03 13:00:00'),
(6, 4, 0, 'no-answer', NULL, '2026-02-04 15:00:00'),
(13, 4, 495, 'answered', 'CEO call - very positive', '2026-02-05 10:30:00'),
(18, 4, 234, 'answered', 'Initial discovery call', '2026-02-06 11:15:00'),
(5, 4, 300, 'answered', 'Contract discussion', '2026-02-11 09:00:00'),
(7, 5, 720, 'converted', 'Contract signed!', '2026-02-04 09:00:00'),
(8, 5, 365, 'answered', 'Pilot program discussion', '2026-02-05 10:00:00'),
(14, 5, 0, 'no-answer', NULL, '2026-02-06 11:00:00'),
(19, 5, 289, 'follow-up', 'Callback scheduled for next week', '2026-02-10 14:00:00'),
(9, 6, 410, 'answered', 'Strong interest expressed', '2026-02-03 11:00:00'),
(10, 6, 0, 'no-answer', NULL, '2026-02-04 12:00:00'),
(15, 6, 530, 'answered', 'Premium package demo', '2026-02-05 13:30:00'),
(20, 6, 198, 'answered', 'Budget discussion', '2026-02-06 10:00:00'),
(15, 6, 445, 'answered', 'Follow up on proposal', '2026-02-12 11:00:00');

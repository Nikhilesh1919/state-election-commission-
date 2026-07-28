-- Government Election Management System (GEMS) Database Seeding Data
-- Target: PostgreSQL

-- 1. Elections
INSERT INTO elections (name, description, status, date) VALUES
('General Assembly Election 2026', 'Legislative Assembly Elections for the State', 'ACTIVE', '2026-11-15'),
('Municipal Corporation Election 2026', 'Local Body Elections for Municipal Corporations', 'UPCOMING', '2026-12-05');

-- 2. Roles
INSERT INTO roles (name, description) VALUES
('Presiding Officer', 'Responsible for overall control of the polling station and ensuring fair conduct.'),
('First Polling Officer', 'Identifies voters and marks names in the electoral roll.'),
('Second Polling Officer', 'Applies indelible ink, issues voter slips, and maintains register.'),
('Third Polling Officer', 'Controls the voting machine and manages voter slips.'),
('Sector Officer', 'Oversees a cluster of polling stations, coordinates logistics, and reports status.'),
('Micro Observer', 'Monitors polling proceedings independently and reports to the Observer.'),
('Counting Supervisor', 'Supervises counting of votes at a designated table.');

-- 3. Districts
INSERT INTO districts (name) VALUES
('Central District'),
('North District'),
('South District'),
('East District'),
('West District'),
('Northeast District'),
('Northwest District'),
('Southeast District');

-- 4. Subdivisions
INSERT INTO subdivisions (name, district_id) VALUES
('Central Subdiv A', 1), ('Central Subdiv B', 1),
('North Subdiv A', 2), ('North Subdiv B', 2),
('South Subdiv A', 3), ('South Subdiv B', 3), ('South Subdiv C', 3),
('East Subdiv A', 4), ('East Subdiv B', 4),
('West Subdiv A', 5), ('West Subdiv B', 5), ('West Subdiv C', 5),
('Northeast Subdiv A', 6), ('Northeast Subdiv B', 6),
('Northwest Subdiv A', 7), ('Northwest Subdiv B', 7),
('Southeast Subdiv A', 8), ('Southeast Subdiv B', 8), ('Southeast Subdiv C', 8),
('State Headquarters', 1); -- 20 Subdivisions

-- 5. Constituencies (25 Constituencies)
INSERT INTO constituencies (name, subdivision_id) VALUES
('Central Constituency A1', 1), ('Central Constituency A2', 1),
('Central Constituency B1', 2),
('North Constituency A1', 3), ('North Constituency A2', 3),
('North Constituency B1', 4),
('South Constituency A1', 5), ('South Constituency A2', 5),
('South Constituency B1', 6), ('South Constituency C1', 7),
('East Constituency A1', 8), ('East Constituency A2', 8),
('East Constituency B1', 9),
('West Constituency A1', 10), ('West Constituency A2', 10),
('West Constituency B1', 11), ('West Constituency C1', 12),
('Northeast Constituency A1', 13), ('Northeast Constituency B1', 14),
('Northwest Constituency A1', 15), ('Northwest Constituency B1', 16),
('Southeast Constituency A1', 17), ('Southeast Constituency B1', 18), ('Southeast Constituency C1', 19),
('HQ Constituency', 20);

-- 6. Departments
INSERT INTO departments (name) VALUES
('Department of Revenue'),
('Department of Education'),
('Department of Health'),
('Department of Public Works'),
('Department of Agriculture');

-- 7. Organisations
INSERT INTO organisations (name, department_id) VALUES
('Land Records Authority', 1),
('Tax Collection Board', 1),
('Primary School Board', 2),
('Higher Secondary Board', 2),
('National Health Mission', 3),
('State Hospital Services', 3),
('Road Construction Agency', 4),
('Water Supply Board', 4),
('Forestry Commission', 5),
('Soil Conservation Wing', 5);

-- 8. Offices
INSERT INTO offices (name, organisation_id, district_id) VALUES
('Revenue Office Central', 1, 1),
('Tax Office North', 2, 2),
('Primary School Central', 3, 1),
('Secondary School South', 4, 3),
('General Hospital West', 6, 5),
('Health Center East', 5, 4),
('PWD Office North', 7, 2),
('Water Board South', 8, 3),
('Forestry Office East', 9, 4),
('Agriculture Office West', 10, 5);

-- 9. Employees (50 Employees)
INSERT INTO employees (name, code, designation, department_id, organisation_id, office_id, district_id, phone_number) VALUES
('Amit Sharma', 'EMP001', 'Senior Registrar', 1, 1, 1, 1, '9876543210'),
('Priya Patel', 'EMP002', 'Tax Inspector', 1, 2, 2, 2, '9876543211'),
('Rajesh Kumar', 'EMP003', 'Head Master', 2, 3, 3, 1, '9876543212'),
('Anjali Singh', 'EMP004', 'Graduate Teacher', 2, 4, 4, 3, '9876543213'),
('Vikram Malhotra', 'EMP005', 'Chief Surgeon', 3, 6, 5, 5, '9876543214'),
('Neha Gupta', 'EMP006', 'Medical Officer', 3, 5, 6, 4, '9876543215'),
('Suresh Raina', 'EMP007', 'Executive Engineer', 4, 7, 7, 2, '9876543216'),
('Deepika Padukone', 'EMP008', 'Assistant Engineer', 4, 8, 8, 3, '9876543217'),
('Ranveer Singh', 'EMP009', 'Forest Ranger', 5, 9, 9, 4, '9876543218'),
('Alia Bhatt', 'EMP010', 'Soil Scientist', 5, 10, 10, 5, '9876543219'),
('Sunil Gavaskar', 'EMP011', 'Junior Clerk', 1, 1, 1, 1, '9876543220'),
('Kapil Dev', 'EMP012', 'Revenue Inspector', 1, 1, 1, 1, '9876543221'),
('Sachin Tendulkar', 'EMP013', 'Primary Teacher', 2, 3, 3, 1, '9876543222'),
('Rahul Dravid', 'EMP014', 'Secondary Teacher', 2, 4, 4, 3, '9876543223'),
('Sourav Ganguly', 'EMP015', 'Staff Nurse', 3, 5, 6, 4, '9876543224'),
('VVS Laxman', 'EMP016', 'Lab Technician', 3, 6, 5, 5, '9876543225'),
('MS Dhoni', 'EMP017', 'Section Officer', 4, 7, 7, 2, '9876543226'),
('Virat Kohli', 'EMP018', 'Supervisor', 4, 8, 8, 3, '9876543227'),
('Rohit Sharma', 'EMP019', 'Forest Guard', 5, 9, 9, 4, '9876543228'),
('Jasprit Bumrah', 'EMP020', 'Field Officer', 5, 10, 10, 5, '9876543229'),
('Kailash Kher', 'EMP021', 'Accountant', 1, 2, 2, 2, '9876543230'),
('Shreya Ghoshal', 'EMP022', 'Tax Assistant', 1, 2, 2, 2, '9876543231'),
('Arijit Singh', 'EMP023', 'Music Teacher', 2, 3, 3, 1, '9876543232'),
('Sonu Nigam', 'EMP024', 'Science Teacher', 2, 4, 4, 3, '9876543233'),
('Udit Narayan', 'EMP025', 'Pharmacist', 3, 5, 6, 4, '9876543234'),
('Lata Mangeshkar', 'EMP026', 'Senior Doctor', 3, 6, 5, 5, '9876543235'),
('Kishore Kumar', 'EMP027', 'Sub-Engineer', 4, 7, 7, 2, '9876543236'),
('Asha Bhosle', 'EMP028', 'Draftsman', 4, 8, 8, 3, '9876543237'),
('R D Burman', 'EMP029', 'Horticulture Officer', 5, 9, 9, 4, '9876543238'),
('S P Balasubrahmanyam', 'EMP030', 'Technical Assistant', 5, 10, 10, 5, '9876543239'),
('Amitabh Bachchan', 'EMP031', 'Administrative Officer', 1, 1, 1, 1, '9876543240'),
('Shah Rukh Khan', 'EMP032', 'Deputy Collector', 1, 1, 1, 1, '9876543241'),
('Salman Khan', 'EMP033', 'Physical Instructor', 2, 3, 3, 1, '9876543242'),
('Aamir Khan', 'EMP034', 'Vice Principal', 2, 4, 4, 3, '9876543243'),
('Akshay Kumar', 'EMP035', 'Health Inspector', 3, 5, 6, 4, '9876543244'),
('Ajay Devgn', 'EMP036', 'Radiologist', 3, 6, 5, 5, '9876543245'),
('Hrithik Roshan', 'EMP037', 'Assistant Surveyor', 4, 7, 7, 2, '9876543246'),
('Ranbir Kapoor', 'EMP038', 'Superintendent', 4, 8, 8, 3, '9876543247'),
('Sanjay Dutt', 'EMP039', 'Nursery Incharge', 5, 9, 9, 4, '9876543248'),
('Suniel Shetty', 'EMP040', 'Agriculture Inspector', 5, 10, 10, 5, '9876543249'),
('Anupam Kher', 'EMP041', 'Record Keeper', 1, 2, 2, 2, '9876543250'),
('Paresh Rawal', 'EMP042', 'Tax Collector', 1, 2, 2, 2, '9876543251'),
('Boman Irani', 'EMP043', 'Librarian', 2, 3, 3, 1, '9876543252'),
('Rajpal Yadav', 'EMP044', 'Lab Assistant', 2, 4, 4, 3, '9876543253'),
('Johnny Lever', 'EMP045', 'Ward Boy', 3, 5, 6, 4, '9876543254'),
('Nana Patekar', 'EMP046', 'Senior Nurse', 3, 6, 5, 5, '9876543255'),
('Pankaj Tripathi', 'EMP047', 'Work Inspector', 4, 7, 7, 2, '9876543256'),
('Manoj Bajpayee', 'EMP048', 'Pump Operator', 4, 8, 8, 3, '9876543257'),
('Nawazuddin Siddiqui', 'EMP049', 'Forestry Supervisor', 5, 9, 9, 4, '9876543258'),
('Irrfan Khan', 'EMP050', 'Seed Analyst', 5, 10, 10, 5, '9876543259');

-- Supabase Database Schema for Payment Management System (PMS)
-- Run this script in the Supabase SQL Editor to set up the database tables and initial data.

-- 1. DROP EXISTING TABLES IF THEY EXIST (FOR FRESH SETUP)
DROP TABLE IF EXISTS payment_creation;
DROP TABLE IF EXISTS channel_funding;
DROP TABLE IF EXISTS payment_approval;
DROP TABLE IF EXISTS posting;
DROP TABLE IF EXISTS make_final_payment;
DROP TABLE IF EXISTS user_management;
DROP TABLE IF EXISTS vendor_master;
DROP TABLE IF EXISTS master;

-- 2. CREATE USER MANAGEMENT TABLE (WITH PAGES ACCESS CONTROL)
CREATE TABLE user_management (
    "Username" TEXT PRIMARY KEY,
    "Password" TEXT NOT NULL,
    "Role" TEXT NOT NULL,
    "Name" TEXT,
    "Email" TEXT,
    "Status" TEXT DEFAULT 'Active',
    "Firms" TEXT,
    "Pages" TEXT
);

-- 3. CREATE VENDOR MASTER TABLE (for Vendor CRUD)
CREATE TABLE vendor_master (
    "Vendor Name" TEXT PRIMARY KEY,
    "Vendor Type" TEXT,
    "GST Number" TEXT,
    "PAN Number" TEXT,
    "Mobile Number" TEXT,
    "Email" TEXT,
    "Address" TEXT,
    "Status" TEXT DEFAULT 'Active'
);

-- 4. CREATE MASTER TABLE FOR DROPDOWNS AND METADATA (INCLUDING PAYMENT MODE)
CREATE TABLE master (
    id SERIAL NOT NULL,
    "Fms Name" TEXT,
    "Firm Name" TEXT,
    "Type of funding" TEXT,
    "Payment Mode" TEXT,
    CONSTRAINT master_pkey PRIMARY KEY (id)
) TABLESPACE pg_default;

-- 5. CREATE PAYMENT CREATION TABLE (Only creation-relevant columns)
CREATE TABLE payment_creation (
    "Payment Number" TEXT PRIMARY KEY,
    "Timestamp" TEXT,
    "Status" TEXT,
    "Unique Number" TEXT,
    "FMS Name" TEXT,
    "Pay To" TEXT,
    "Amount" NUMERIC,
    "Remarks" TEXT,
    "Attachment URL" TEXT,
    "Maker" TEXT,
    "Checker" TEXT,
    "Approver" TEXT,
    "Planned Date" TEXT,
    "Actual Date" TEXT,
    "Delay Days" NUMERIC,
    "Created By" TEXT,
    "Created At" TEXT,
    "Updated At" TEXT,
    "Priority" TEXT,
    "Department" TEXT,
    "Required Date" TEXT,
    "Supporting Documents" TEXT,
    "Checker Remarks" TEXT,
    "Approver Remarks" TEXT,
    "Approval History" TEXT,
    "Reason" TEXT,
    "Approval Status" TEXT,
    "Firm Name" TEXT
);

-- 6. CREATE CHANNEL FUNDING TABLE (Creation + Funding columns)
CREATE TABLE channel_funding (
    "Payment Number" TEXT PRIMARY KEY,
    "Timestamp" TEXT,
    "Status" TEXT,
    "Unique Number" TEXT,
    "FMS Name" TEXT,
    "Pay To" TEXT,
    "Amount" NUMERIC,
    "Remarks" TEXT,
    "Attachment URL" TEXT,
    "Maker" TEXT,
    "Checker" TEXT,
    "Approver" TEXT,
    "Planned Date" TEXT,
    "Actual Date" TEXT,
    "Delay Days" NUMERIC,
    "Created By" TEXT,
    "Created At" TEXT,
    "Updated At" TEXT,
    "Priority" TEXT,
    "Department" TEXT,
    "Required Date" TEXT,
    "Supporting Documents" TEXT,
    "Checker Remarks" TEXT,
    "Approver Remarks" TEXT,
    "Approval History" TEXT,
    "Reason" TEXT,
    "Approval Status" TEXT,
    "Type of funding" TEXT,
    "Funding Remarks" TEXT,
    "Actual" TEXT,
    "Delay" NUMERIC,
    "StatusColP" TEXT,
    "Firm Name" TEXT
);

-- 7. CREATE PAYMENT APPROVAL TABLE (Creation + Funding + Auditor Approval columns)
CREATE TABLE payment_approval (
    "Payment Number" TEXT PRIMARY KEY,
    "Timestamp" TEXT,
    "Status" TEXT,
    "Unique Number" TEXT,
    "FMS Name" TEXT,
    "Pay To" TEXT,
    "Amount" NUMERIC,
    "Remarks" TEXT,
    "Attachment URL" TEXT,
    "Maker" TEXT,
    "Checker" TEXT,
    "Approver" TEXT,
    "Planned Date" TEXT,
    "Actual Date" TEXT,
    "Delay Days" NUMERIC,
    "Created By" TEXT,
    "Created At" TEXT,
    "Updated At" TEXT,
    "Priority" TEXT,
    "Department" TEXT,
    "Required Date" TEXT,
    "Supporting Documents" TEXT,
    "Checker Remarks" TEXT,
    "Approver Remarks" TEXT,
    "Approval History" TEXT,
    "Reason" TEXT,
    "Approval Status" TEXT,
    "Type of funding" TEXT,
    "Funding Remarks" TEXT,
    "Actual" TEXT,
    "Delay" NUMERIC,
    "StatusColP" TEXT,
    "Actual 2" TEXT,
    "Status2" TEXT,
    "Remarks 2" TEXT,
    "Firm Name" TEXT
);

-- 8. CREATE POSTING TABLE (Creation + Funding + Approval + Posting columns)
CREATE TABLE posting (
    "Payment Number" TEXT PRIMARY KEY,
    "Timestamp" TEXT,
    "Status" TEXT,
    "Unique Number" TEXT,
    "FMS Name" TEXT,
    "Pay To" TEXT,
    "Amount" NUMERIC,
    "Remarks" TEXT,
    "Attachment URL" TEXT,
    "Maker" TEXT,
    "Checker" TEXT,
    "Approver" TEXT,
    "Planned Date" TEXT,
    "Actual Date" TEXT,
    "Delay Days" NUMERIC,
    "Created By" TEXT,
    "Created At" TEXT,
    "Updated At" TEXT,
    "Priority" TEXT,
    "Department" TEXT,
    "Required Date" TEXT,
    "Supporting Documents" TEXT,
    "Checker Remarks" TEXT,
    "Approver Remarks" TEXT,
    "Approval History" TEXT,
    "Reason" TEXT,
    "Approval Status" TEXT,
    "Type of funding" TEXT,
    "Funding Remarks" TEXT,
    "Actual" TEXT,
    "Delay" NUMERIC,
    "StatusColP" TEXT,
    "Actual 2" TEXT,
    "Status2" TEXT,
    "Remarks 2" TEXT,
    "Planned 3" TEXT,
    "Actual3" TEXT,
    "Time Delay3" NUMERIC,
    "Firm Name" TEXT
);

-- 9. CREATE MAKE FINAL PAYMENT TABLE (All columns, including final disbursement UTR and Remarks)
CREATE TABLE make_final_payment (
    "Payment Number" TEXT PRIMARY KEY,
    "Timestamp" TEXT,
    "Status" TEXT,
    "Unique Number" TEXT,
    "FMS Name" TEXT,
    "Pay To" TEXT,
    "Amount" NUMERIC,
    "Remarks" TEXT,
    "Attachment URL" TEXT,
    "Maker" TEXT,
    "Checker" TEXT,
    "Approver" TEXT,
    "Payment Mode" TEXT,
    "Planned Date" TEXT,
    "Actual Date" TEXT,
    "Delay Days" NUMERIC,
    "Created By" TEXT,
    "Created At" TEXT,
    "Updated At" TEXT,
    "Priority" TEXT,
    "Department" TEXT,
    "Required Date" TEXT,
    "Supporting Documents" TEXT,
    "Checker Remarks" TEXT,
    "Approver Remarks" TEXT,
    "Finance Remarks" TEXT,
    "Approval History" TEXT,
    "Actual 2" TEXT,
    "Status2" TEXT,
    "Remarks 2" TEXT,
    "Planned 3" TEXT,
    "Actual3" TEXT,
    "Time Delay3" NUMERIC,
    "Planned 4" TEXT,
    "Actual 4" TEXT,
    "Time Delay 4" NUMERIC,
    "Reason" TEXT,
    "Approval Status" TEXT,
    "Type of funding" TEXT,
    "Funding Remarks" TEXT,
    "Actual" TEXT,
    "Delay" NUMERIC,
    "StatusColP" TEXT,
    "Firm Name" TEXT
);

-- Disable Row Level Security to make tables publicly unrestricted
ALTER TABLE user_management DISABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_master DISABLE ROW LEVEL SECURITY;
ALTER TABLE master DISABLE ROW LEVEL SECURITY;
ALTER TABLE payment_creation DISABLE ROW LEVEL SECURITY;
ALTER TABLE channel_funding DISABLE ROW LEVEL SECURITY;
ALTER TABLE payment_approval DISABLE ROW LEVEL SECURITY;
ALTER TABLE posting DISABLE ROW LEVEL SECURITY;
ALTER TABLE make_final_payment DISABLE ROW LEVEL SECURITY;

-- 10. SEED USER ACCOUNTS (WITH DEFAULT PAGE ACCESS)
INSERT INTO user_management ("Username", "Password", "Role", "Name", "Email", "Status", "Firms", "Pages") VALUES
('admin', 'admin123', 'Admin', 'System Admin', 'admin@company.com', 'Active', 'Pmmpl, RKL, Purab, Refrasynth', 'Dashboard, Payment Creation, Channel Funding, Payment Approval, Posting, Make Payment, User Management'),
('maker', 'maker123', 'Maker', 'John Maker', 'maker@company.com', 'Active', 'Pmmpl, RKL', 'Dashboard, Payment Creation'),
('checker', 'checker123', 'Checker', 'Sarah Checker', 'checker@company.com', 'Active', 'Pmmpl, RKL, Purab', 'Dashboard, Payment Creation, Payment Approval'),
('approver', 'approver123', 'Approver', 'Michael Approver', 'approver@company.com', 'Active', 'Pmmpl, RKL, Purab, Refrasynth', 'Dashboard, Payment Approval'),
('finance', 'finance123', 'Finance', 'David Finance', 'finance@company.com', 'Active', 'Pmmpl, RKL, Purab, Refrasynth', 'Dashboard, Channel Funding, Posting, Make Payment'),
('viewer', 'viewer123', 'Viewer', 'Alice Viewer', 'viewer@company.com', 'Active', 'Pmmpl', 'Dashboard');

-- 11. SEED VENDORS LIST
INSERT INTO vendor_master ("Vendor Name", "Vendor Type", "GST Number", "PAN Number", "Mobile Number", "Email", "Address", "Status") VALUES
('Acme Corp', 'Manufacturer', '27AAAAA1111A1Z1', 'AAAAA1111A', '9876543201', 'info@acme.com', '123 Industrial Area, Mumbai', 'Active'),
('Global Logistics', 'Service Provider', '27BBBBB2222B2Z2', 'BBBBB2222B', '9876543202', 'billing@globallogistics.com', '456 Port Road, Chennai', 'Active'),
('Prime Solutions', 'Consultant', '27CCCCC3333C3Z3', 'CCCCC3333C', '9876543203', 'contact@primesolutions.com', '789 Tech Park, Bangalore', 'Active'),
('Delta Tech Ltd', 'Distributor', '27DDDDD4444D4Z4', 'DDDDD4444D', '9876543204', 'support@deltatech.com', '101 Cyber City, Hyderabad', 'Active');

-- 12. SEED MASTER DROPDOWNS (Firm Names, Funding Types, FMS Names, Payment Modes)
INSERT INTO master ("Fms Name", "Firm Name", "Type of funding", "Payment Mode") VALUES
('Repair FMS', 'Pmmpl', 'GDFSFY', 'NEFT'),
('Store FMS', 'RKL', 'BHFDDF', 'RTGS'),
('Purchase FMS Po Advance', 'Purab', 'AFAFAEF', 'IMPS'),
('Fixed Asset FMS Advance', 'Refrasynth', 'AEAFAEFA', 'UPI'),
('Travel FMS', NULL, 'EAF', 'Cash'),
('Advance FMS Employee', NULL, NULL, 'Cheque'),
('Car FMS', NULL, NULL, NULL),
('Sent Truck FMS', NULL, NULL, NULL),
('Labour Payment Fms', NULL, NULL, NULL),
('Sales Expenses Fms', NULL, NULL, NULL),
('Subscription FMS', NULL, NULL, NULL),
('Service FMS', NULL, NULL, NULL),
('Fixed Asset Against PI', NULL, NULL, NULL),
('Purchase From Management', NULL, NULL, NULL),
('Utility Fms', NULL, NULL, NULL),
('All Vendors Payment', NULL, NULL, NULL),
('All Freight Payment', NULL, NULL, NULL),
('Application Order Fms', NULL, NULL, NULL),
('Application Order Fms Advance', NULL, NULL, NULL),
('Fuel Fms', NULL, NULL, NULL),
('Store Fms Freight', NULL, NULL, NULL),
('Transfer Material', NULL, NULL, NULL),
('New Fixed Asset Fms Freight', NULL, NULL, NULL),
('Application Order To Collection Freight', NULL, NULL, NULL),
('Government Payment', NULL, NULL, NULL),
('Director Payment', NULL, NULL, NULL),
('Credit Card Payment', NULL, NULL, NULL),
('Hr Fms', NULL, NULL, NULL),
('Pasmin Payroll V.2', NULL, NULL, NULL),
('Sales Commission Fms', NULL, NULL, NULL),
('Repair Fms Freight', NULL, NULL, NULL),
('New Repair Fms Pmmpl V.2', NULL, NULL, NULL),
('Material Purchase From Management Fms', NULL, NULL, NULL),
('Material Return', NULL, NULL, NULL),
('Sales of Raw Material', NULL, NULL, NULL),
('New Sales Expenses Fms V.02', NULL, NULL, NULL),
('Incentive Payment FMS Pasmin', NULL, NULL, NULL),
('Subscription FMS Pasmin Realty', NULL, NULL, NULL),
('Store FMS Office', NULL, NULL, NULL),
('Store FMS React Freight', NULL, NULL, NULL),
('Fixed Asset React Freight Payment', NULL, NULL, NULL),
('Fixed Asset FMS Advance React', NULL, NULL, NULL),
('Store FMS React V.01', NULL, NULL, NULL),
('Hr Application', NULL, NULL, NULL),
('New Freight Payment Application', NULL, NULL, NULL);

-- Seed initial test payment record to payment_creation to make sure everything works
INSERT INTO payment_creation (
    "Payment Number", "Timestamp", "Status", "Unique Number", "FMS Name", "Pay To", "Amount",
    "Remarks", "Attachment URL", "Maker", "Checker", "Approver", "Planned Date",
    "Actual Date", "Delay Days", "Created By", "Created At", "Updated At", "Priority", "Department",
    "Required Date", "Supporting Documents", "Checker Remarks", "Approver Remarks", "Approval History"
) VALUES (
    'AP-01',
    '2026-07-06T12:00:00.000Z',
    'Submitted',
    'pay-uuid-test-1',
    'Repair FMS',
    'Acme Corp',
    150000,
    'Initial seed request for office setup procurement.',
    '',
    'John Maker',
    'Sarah Checker',
    '',
    '2026-07-11T12:00:00.000Z',
    '',
    0,
    'maker',
    '2026-07-06T12:00:00.000Z',
    '2026-07-06T12:00:00.000Z',
    'Medium',
    'Admin',
    '2026-07-11T12:00:00.000Z',
    'Invoice',
    '',
    '',
    '[{"title":"Payment Request Created","user":"John Maker (Maker)","timestamp":"2026-07-06T12:00:00.000Z","comment":"Initial seed request"}]'
);

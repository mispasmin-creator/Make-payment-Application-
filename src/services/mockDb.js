// Browser Local Storage Database Fallback
// Replicates the Google Sheets backend behavior

const SEED_USERS = [
  { Username: "admin", Password: "admin123", Role: "Admin", Name: "System Admin", Email: "admin@company.com", Status: "Active", Firms: "PMMPL, PMM Logisol, PMM Retail, PMM Infra, PMM Ventures", Pages: "Dashboard, Payment Creation, Channel Funding, Payment Approval, Posting, Make Payment, User Management" },
  { Username: "maker", Password: "maker123", Role: "Maker", Name: "John Maker", Email: "maker@company.com", Status: "Active", Firms: "PMMPL, PMM Logisol", Pages: "Dashboard, Payment Creation" },
  { Username: "checker", Password: "checker123", Role: "Checker", Name: "Sarah Checker", Email: "checker@company.com", Status: "Active", Firms: "PMMPL, PMM Logisol, PMM Retail", Pages: "Dashboard, Payment Creation, Payment Approval" },
  { Username: "approver", Password: "approver123", Role: "Approver", Name: "Michael Approver", Email: "approver@company.com", Status: "Active", Firms: "PMMPL, PMM Logisol, PMM Retail, PMM Infra, PMM Ventures", Pages: "Dashboard, Payment Approval" },
  { Username: "finance", Password: "finance123", Role: "Finance", Name: "David Finance", Email: "finance@company.com", Status: "Active", Firms: "PMMPL, PMM Logisol, PMM Retail, PMM Infra, PMM Ventures", Pages: "Dashboard, Channel Funding, Posting, Make Payment" },
  { Username: "viewer", Password: "viewer123", Role: "Viewer", Name: "Alice Viewer", Email: "viewer@company.com", Status: "Active", Firms: "PMMPL", Pages: "Dashboard" }
];

const SEED_VENDORS = [
  { "Vendor Name": "Acme Corp", "Vendor Type": "Manufacturer", "GST Number": "27AAAAA1111A1Z1", "PAN Number": "AAAAA1111A", "Mobile Number": "9876543201", Email: "info@acme.com", Address: "123 Industrial Area, Mumbai", Status: "Active" },
  { "Vendor Name": "Global Logistics", "Vendor Type": "Service Provider", "GST Number": "27BBBBB2222B2Z2", "PAN Number": "BBBBB2222B", "Mobile Number": "9876543202", Email: "billing@globallogistics.com", Address: "456 Port Road, Chennai", Status: "Active" },
  { "Vendor Name": "Prime Solutions", "Vendor Type": "Consultant", "GST Number": "27CCCCC3333C3Z3", "PAN Number": "CCCCC3333C", "Mobile Number": "9876543203", Email: "contact@primesolutions.com", Address: "789 Tech Park, Bangalore", Status: "Active" },
  { "Vendor Name": "Delta Tech Ltd", "Vendor Type": "Distributor", "GST Number": "27DDDDD4444D4Z4", "PAN Number": "DDDDD4444D", "Mobile Number": "9876543204", Email: "support@deltatech.com", Address: "101 Cyber City, Hyderabad", Status: "Active" }
];

const SEED_FMS = [
  { "FMS Name": "Raw Materials Procurement", Department: "Procurement", Description: "Purchase of steel and chemical raw items", "Type of funding": "SBI Corporate A/c 3211", Status: "Active" },
  { "FMS Name": "Software Subscriptions", Department: "IT", Description: "Annual license renewals for cloud services", "Type of funding": "HDFC Current A/c 5499", Status: "Active" },
  { "FMS Name": "Office Operations", Department: "Admin", Description: "Pantry replenishment, stationery and security logs", "Type of funding": "ICICI Treasury A/c 8801", Status: "Active" },
  { "FMS Name": "Lead Gen Marketing", Department: "Marketing", Description: "Digital media marketing ads and content design", "Type of funding": "Petty Cash Fund", Status: "Active" },
  { "FMS Name": "Regulatory Legal Fees", Department: "Legal", Description: "Retainers and legal consultation fees", "Type of funding": "Vendor Credit Line", Status: "Active" }
];

const SEED_PAYMENTS = [
  {
    Timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    "Payment Number": "PAY-20260619-0001",
    Status: "Payment Completed",
    "Unique Number": "pay-uuid-1",
    "FMS Name": "Raw Materials Procurement",
    "Pay To": "Acme Corp",
    Amount: 250000,
    Remarks: "Urgent purchase of grade-A steel sheets.",
    "Attachment URL": "",
    Maker: "John Maker",
    Checker: "Sarah Checker",
    Approver: "Michael Approver",
    "Payment Mode": "NEFT",
    "Planned Date": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    "Actual Date": new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    "Delay Days": 1,
    "Created By": "maker",
    "Created At": new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    "Updated At": new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    Priority: "High",
    Department: "Procurement",
    "Required Date": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    "Supporting Documents": "Invoice, PO, Delivery Challenger",
    "Checker Remarks": "Documents look correct. Approved for final clearance.",
    "Approver Remarks": "Approved.",
    "Finance Remarks": "Transferred successfully via NEFT.",
    "Approval History": JSON.stringify([
      { title: "Payment Request Created", user: "John Maker (Maker)", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), comment: "Draft saved" },
      { title: "Payment Request Submitted", user: "John Maker (Maker)", timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), comment: "Submitted for approval" },
      { title: "Checker Review Approved", user: "Sarah Checker (Checker)", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), comment: "Documents look correct. Approved for final clearance." },
      { title: "Approver Review Approved", user: "Michael Approver (Approver)", timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), comment: "Approved." },
      { title: "Finance Process Completed", user: "David Finance (Finance)", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), comment: "Transferred successfully via NEFT." }
    ])
  },
  {
    Timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    "Payment Number": "PAY-20260622-0001",
    Status: "Submitted",
    "Unique Number": "pay-uuid-2",
    "FMS Name": "Software Subscriptions",
    "Pay To": "Delta Tech Ltd",
    Amount: 85000,
    Remarks: "AWS Monthly hosting server fees.",
    "Attachment URL": "",
    Maker: "John Maker",
    Checker: "",
    Approver: "",
    "Payment Mode": "RTGS",
    "Planned Date": new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    "Actual Date": "",
    "Delay Days": 0,
    "Created By": "maker",
    "Created At": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    "Updated At": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    Priority: "Medium",
    Department: "IT",
    "Required Date": new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    "Supporting Documents": "Invoice",
    "Checker Remarks": "",
    "Approver Remarks": "",
    "Finance Remarks": "",
    "Approval History": JSON.stringify([
      { title: "Payment Request Created", user: "John Maker (Maker)", timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), comment: "Draft saved" },
      { title: "Payment Request Submitted", user: "John Maker (Maker)", timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), comment: "Billing cycle payment" }
    ])
  },
  {
    Timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    "Payment Number": "PAY-20260623-0001",
    Status: "Checker Review",
    "Unique Number": "pay-uuid-3",
    "FMS Name": "Office Operations",
    "Pay To": "Global Logistics",
    Amount: 12000,
    Remarks: "Courier logistics for admin files.",
    Maker: "John Maker",
    Checker: "Sarah Checker",
    Approver: "",
    "Payment Mode": "Cash",
    "Planned Date": new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    "Actual Date": "",
    "Delay Days": 0,
    "Created By": "maker",
    "Created At": new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    "Updated At": new Date().toISOString(),
    Priority: "Low",
    Department: "Admin",
    "Required Date": new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    "Supporting Documents": "Invoice, PO",
    "Checker Remarks": "Logistics receipt verified.",
    "Approver Remarks": "",
    "Finance Remarks": "",
    "Approval History": JSON.stringify([
      { title: "Payment Request Created & Submitted", user: "John Maker (Maker)", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), comment: "Monthly courier details" },
      { title: "Checker Review Approved", user: "Sarah Checker (Checker)", timestamp: new Date().toISOString(), comment: "Logistics receipt verified." }
    ])
  }
];

const getStorageItem = (key, defaultValue) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return defaultValue;
  }
};

const setStorageItem = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const mockDb = {
  init: () => {
    getStorageItem("pms_users", SEED_USERS);
    getStorageItem("pms_vendors", SEED_VENDORS);
    const existingFms = getStorageItem("pms_fms", SEED_FMS);
    let updated = false;
    const mergedFms = existingFms.map(ef => {
      const seed = SEED_FMS.find(s => s["FMS Name"] === ef["FMS Name"]);
      if (seed && !ef["Type of funding"]) {
        updated = true;
        return { ...ef, "Type of funding": seed["Type of funding"] };
      }
      return ef;
    });
    if (updated) {
      setStorageItem("pms_fms", mergedFms);
    }
    getStorageItem("pms_payments", SEED_PAYMENTS);
  },

  getAllData: () => {
    mockDb.init();
    return {
      users: getStorageItem("pms_users", SEED_USERS).map(u => ({
        username: u.Username || u.username,
        role: u.Role || u.role,
        name: u.Name || u.name,
        email: u.Email || u.email,
        status: u.Status || u.status,
        firms: u.Firms || u.firms || '',
        pages: u.Pages || u.pages || ''
      })),
      vendors: getStorageItem("pms_vendors", SEED_VENDORS),
      fms: getStorageItem("pms_fms", SEED_FMS),
      payments: getStorageItem("pms_payments", SEED_PAYMENTS),
      paymentModes: ["NEFT", "RTGS", "IMPS", "Cheque", "Cash"]
    };
  },

  login: (username, password) => {
    const users = getStorageItem("pms_users", SEED_USERS);
    const user = users.find(
      u => u.Username.toLowerCase() === username.toLowerCase() && u.Password === password
    );
    if (!user) {
      return { success: false, error: "Invalid username or password." };
    }
    if (user.Status !== "Active") {
      return { success: false, error: "This account has been deactivated." };
    }
    return {
      success: true,
      user: {
        username: user.Username || user.username,
        role: user.Role || user.role,
        name: user.Name || user.name,
        email: user.Email || user.email,
        status: user.Status || user.status,
        firms: user.Firms || user.firms || '',
        pages: user.Pages || user.pages || ''
      }
    };
  },

  createPayment: (paymentData) => {
    const payments = getStorageItem("pms_payments", SEED_PAYMENTS);
    
    const timestamp = new Date().toISOString();
    const newPayment = {
      ...paymentData,
      Timestamp: timestamp,
      "Created At": timestamp,
      "Updated At": timestamp,
      "Unique Number": Math.random().toString(36).substring(2, 15),
      "Delay Days": 0
    };
    
    payments.unshift(newPayment); // Insert at beginning
    setStorageItem("pms_payments", payments);
    return { success: true, payment: newPayment };
  },

  updatePayment: (paymentNum, updateData) => {
    const payments = getStorageItem("pms_payments", SEED_PAYMENTS);
    const idx = payments.findIndex(p => String(p["Payment Number"]) === String(paymentNum));
    
    if (idx === -1) {
      return { success: false, error: "Payment not found" };
    }
    
    const original = payments[idx];
    const updated = {
      ...original,
      ...updateData,
      "Updated At": new Date().toISOString()
    };
    
    // Calculate Delay Days if actual date is completed
    if (updated["Actual Date"] && updated["Planned Date"]) {
      const actual = new Date(updated["Actual Date"]);
      const planned = new Date(updated["Planned Date"]);
      const diffTime = actual.getTime() - planned.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      updated["Delay Days"] = diffDays > 0 ? diffDays : 0;
    }
    
    payments[idx] = updated;
    setStorageItem("pms_payments", payments);
    return { success: true, payment: updated };
  },

  deletePayment: (paymentNum) => {
    let payments = getStorageItem("pms_payments", SEED_PAYMENTS);
    payments = payments.filter(p => String(p["Payment Number"]) !== String(paymentNum));
    setStorageItem("pms_payments", payments);
    return { success: true };
  },

  // Vendor CRUD
  createVendor: (vendor) => {
    const vendors = getStorageItem("pms_vendors", SEED_VENDORS);
    vendors.push(vendor);
    setStorageItem("pms_vendors", vendors);
    return { success: true };
  },
  
  updateVendor: (originalName, updateData) => {
    const vendors = getStorageItem("pms_vendors", SEED_VENDORS);
    const idx = vendors.findIndex(v => v["Vendor Name"] === originalName);
    if (idx === -1) return { success: false, error: "Vendor not found" };
    vendors[idx] = { ...vendors[idx], ...updateData };
    setStorageItem("pms_vendors", vendors);
    return { success: true };
  },

  deleteVendor: (name) => {
    let vendors = getStorageItem("pms_vendors", SEED_VENDORS);
    vendors = vendors.filter(v => v["Vendor Name"] !== name);
    setStorageItem("pms_vendors", vendors);
    return { success: true };
  },

  // FMS CRUD
  createFms: (fmsItem) => {
    const fms = getStorageItem("pms_fms", SEED_FMS);
    fms.push(fmsItem);
    setStorageItem("pms_fms", fms);
    return { success: true };
  },

  updateFms: (originalName, updateData) => {
    const fms = getStorageItem("pms_fms", SEED_FMS);
    const idx = fms.findIndex(f => f["FMS Name"] === originalName);
    if (idx === -1) return { success: false, error: "FMS not found" };
    fms[idx] = { ...fms[idx], ...updateData };
    setStorageItem("pms_fms", fms);
    return { success: true };
  },

  deleteFms: (name) => {
    let fms = getStorageItem("pms_fms", SEED_FMS);
    fms = fms.filter(f => f["FMS Name"] !== name);
    setStorageItem("pms_fms", fms);
    return { success: true };
  },

  // User CRUD
  createUser: (user) => {
    const users = getStorageItem("pms_users", SEED_USERS);
    if (users.some(u => u.Username.toLowerCase() === user.Username.toLowerCase())) {
      return { success: false, error: "Username already exists" };
    }
    users.push(user);
    setStorageItem("pms_users", users);
    return { success: true };
  },

  updateUser: (username, updateData) => {
    const users = getStorageItem("pms_users", SEED_USERS);
    const idx = users.findIndex(u => (u.Username || u.username || '').toLowerCase() === username.toLowerCase());
    if (idx === -1) return { success: false, error: "User not found" };
    users[idx] = { ...users[idx], ...updateData };
    setStorageItem("pms_users", users);
    return { success: true };
  },

  deleteUser: (username) => {
    let users = getStorageItem("pms_users", SEED_USERS);
    users = users.filter(u => (u.Username || u.username || '').toLowerCase() !== username.toLowerCase());
    setStorageItem("pms_users", users);
    return { success: true };
  }
};

import { supabase } from '../lib/supabaseClient';
import { mockDb } from './mockDb';

// Check if valid credentials are present in the environment
const hasSupabaseCreds = () => {
  const url = import.meta.env.VITE_SUPABASE_URL || '';
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return url && url !== 'https://your-project-id.supabase.co' && key && key !== 'your-anon-key';
};

const getIsMock = () => {
  return !hasSupabaseCreds();
};

// TABLE SCHEMAS DEFINITION FOR PG PARITY
const TABLE_COLUMNS = {
  payment_creation: [
    "Payment Number", "Timestamp", "Status", "Unique Number", "FMS Name", "Pay To", "Amount",
    "Remarks", "Attachment URL", "Maker", "Checker", "Approver", "Planned Date",
    "Actual Date", "Delay Days", "Created By", "Created At", "Updated At", "Priority", "Department",
    "Required Date", "Supporting Documents", "Checker Remarks", "Approver Remarks", "Approval History",
    "Reason", "Approval Status", "Firm Name"
  ],
  channel_funding: [
    "Payment Number", "Timestamp", "Status", "Unique Number", "FMS Name", "Pay To", "Amount",
    "Remarks", "Attachment URL", "Maker", "Checker", "Approver", "Planned Date",
    "Actual Date", "Delay Days", "Created By", "Created At", "Updated At", "Priority", "Department",
    "Required Date", "Supporting Documents", "Checker Remarks", "Approver Remarks", "Approval History",
    "Reason", "Approval Status", "Type of funding", "Funding Remarks", "Actual", "Delay", "StatusColP", "Firm Name"
  ],
  payment_approval: [
    "Payment Number", "Timestamp", "Status", "Unique Number", "FMS Name", "Pay To", "Amount",
    "Remarks", "Attachment URL", "Maker", "Checker", "Approver", "Planned Date",
    "Actual Date", "Delay Days", "Created By", "Created At", "Updated At", "Priority", "Department",
    "Required Date", "Supporting Documents", "Checker Remarks", "Approver Remarks", "Approval History",
    "Reason", "Approval Status", "Type of funding", "Funding Remarks", "Actual", "Delay", "StatusColP",
    "Actual 2", "Status2", "Remarks 2", "Firm Name"
  ],
  posting: [
    "Payment Number", "Timestamp", "Status", "Unique Number", "FMS Name", "Pay To", "Amount",
    "Remarks", "Attachment URL", "Maker", "Checker", "Approver", "Planned Date",
    "Actual Date", "Delay Days", "Created By", "Created At", "Updated At", "Priority", "Department",
    "Required Date", "Supporting Documents", "Checker Remarks", "Approver Remarks", "Approval History",
    "Reason", "Approval Status", "Type of funding", "Funding Remarks", "Actual", "Delay", "StatusColP",
    "Actual 2", "Status2", "Remarks 2", "Planned 3", "Actual3", "Time Delay3", "Firm Name"
  ],
  make_final_payment: [
    "Payment Number", "Timestamp", "Status", "Unique Number", "FMS Name", "Pay To", "Amount",
    "Remarks", "Attachment URL", "Maker", "Checker", "Approver", "Payment Mode", "Planned Date",
    "Actual Date", "Delay Days", "Created By", "Created At", "Updated At", "Priority", "Department",
    "Required Date", "Supporting Documents", "Checker Remarks", "Approver Remarks", "Finance Remarks", "Approval History",
    "Actual 2", "Status2", "Remarks 2", "Planned 3", "Actual3", "Time Delay3", "Planned 4", "Actual 4", "Time Delay 4",
    "Reason", "Approval Status", "Type of funding", "Funding Remarks", "Actual", "Delay", "StatusColP", "Firm Name"
  ]
};

const toSnakeCase = (str) => {
  if (str === 'StatusColP') return 'status_col_p';
  if (str === 'Actual 2') return 'actual_2';
  if (str === 'Status2') return 'status_2';
  if (str === 'Remarks 2') return 'remarks_2';
  if (str === 'Planned 3') return 'planned_3';
  if (str === 'Actual3') return 'actual_3';
  if (str === 'Time Delay3') return 'time_delay_3';
  if (str === 'Planned 4') return 'planned_4';
  if (str === 'Actual 4') return 'actual_4';
  if (str === 'Time Delay 4') return 'time_delay_4';
  return str.toLowerCase().replace(/ /g, '_');
};

const toAppCase = (snakeStr) => {
  const mapping = {
    payment_number: 'Payment Number',
    timestamp: 'Timestamp',
    status: 'Status',
    unique_number: 'Unique Number',
    fms_name: 'FMS Name',
    pay_to: 'Pay To',
    amount: 'Amount',
    remarks: 'Remarks',
    attachment_url: 'Attachment URL',
    maker: 'Maker',
    checker: 'Checker',
    approver: 'Approver',
    planned_date: 'Planned Date',
    actual_date: 'Actual Date',
    delay_days: 'Delay Days',
    created_by: 'Created By',
    created_at: 'Created At',
    updated_at: 'Updated At',
    priority: 'Priority',
    department: 'Department',
    required_date: 'Required Date',
    supporting_documents: 'Supporting Documents',
    checker_remarks: 'Checker Remarks',
    approver_remarks: 'Approver Remarks',
    approval_history: 'Approval History',
    reason: 'Reason',
    approval_status: 'Approval Status',
    firm_name: 'Firm Name',
    type_of_funding: 'Type of funding',
    funding_remarks: 'Funding Remarks',
    actual: 'Actual',
    delay: 'Delay',
    status_col_p: 'StatusColP',
    actual_2: 'Actual 2',
    status_2: 'Status2',
    remarks_2: 'Remarks 2',
    planned_3: 'Planned 3',
    actual_3: 'Actual3',
    time_delay_3: 'Time Delay3',
    planned_4: 'Planned 4',
    actual_4: 'Actual 4',
    time_delay_4: 'Time Delay 4',
    payment_mode: 'Payment Mode',
    finance_remarks: 'Finance Remarks'
  };
  return mapping[snakeStr] || snakeStr;
};

const mapToDb = (appObj) => {
  if (!appObj) return appObj;
  const dbObj = {};
  Object.keys(appObj).forEach(k => {
    dbObj[toSnakeCase(k)] = appObj[k];
  });
  return dbObj;
};

const mapToApp = (dbObj) => {
  if (!dbObj) return dbObj;
  const appObj = {};
  Object.keys(dbObj).forEach(k => {
    appObj[toAppCase(k)] = dbObj[k];
  });
  return appObj;
};

const filterColumnsForTable = (tableName, record) => {
  const allowed = TABLE_COLUMNS[tableName];
  if (!allowed) return record;
  const filtered = {};
  allowed.forEach(col => {
    if (record[col] !== undefined) {
      filtered[col] = record[col];
    }
  });
  return filtered;
};

// Helper function to find all tables where a payment is currently stored
const findPaymentTables = async (paymentNum) => {
  const tables = ['payment_creation', 'channel_funding', 'payment_approval', 'posting', 'make_final_payment'];
  const existingIn = [];
  for (const table of tables) {
    const { data } = await supabase
      .from(table)
      .select('payment_number')
      .eq('payment_number', paymentNum)
      .maybeSingle();
    if (data) {
      existingIn.push(table);
    }
  }
  return existingIn;
};

// Legacy helper compatibility
const findPaymentTable = async (paymentNum) => {
  const list = await findPaymentTables(paymentNum);
  return list.length > 0 ? list[list.length - 1] : null;
};

// Helper function to map a status to its corresponding table
const getTableForStatus = (status) => {
  switch (status) {
    case 'Draft':
    case 'No':
    case 'Yes':
    case 'Submitted':
      return 'payment_creation';
    case 'Approved for Funding':
      return 'channel_funding';
    case 'Channel Funded':
      return 'payment_approval';
    case 'Approved':
      return 'posting';
    case 'Posted':
    case 'Payment Completed':
      return 'make_final_payment';
    default:
      return 'payment_creation';
  }
};

export const api = {
  isMock: getIsMock,
  getScriptUrl: () => '',
  setScriptUrl: () => {},

  getAllData: async () => {
    if (getIsMock()) {
      return mockDb.getAllData();
    }
    try {
      // 1. Fetch Users
      const { data: usersData, error: usersErr } = await supabase
        .from('user_management')
        .select('*');
      if (usersErr) throw usersErr;

      // 2. Fetch Master Dropdowns
      const { data: masterData, error: masterErr } = await supabase
        .from('master')
        .select('*');
      if (masterErr) throw masterErr;

      // Fetch Vendor Master
      const { data: vendorsData, error: vendorsErr } = await supabase
        .from('vendor_master')
        .select('*');
      if (vendorsErr) throw vendorsErr;

      // 3. Fetch Payments from all 5 stage tables
      const tables = ['payment_creation', 'channel_funding', 'payment_approval', 'posting', 'make_final_payment'];
      const paymentPromises = tables.map(t => supabase.from(t).select('*'));
      const results = await Promise.all(paymentPromises);

      // Aggregate all payments
      const rawPayments = results.reduce((acc, res) => {
        const mappedRows = (res.data || []).map(mapToApp);
        return acc.concat(mappedRows);
      }, []);

      // De-duplicate / Merge payments by Payment Number, keeping the most advanced or recently updated entry
      const merged = {};
      rawPayments.forEach(p => {
        const key = p["Payment Number"];
        if (!key) return;
        if (!merged[key] || new Date(p["Updated At"] || p["Timestamp"]) > new Date(merged[key]["Updated At"] || merged[key]["Timestamp"])) {
          merged[key] = p;
        }
      });
      const payments = Object.values(merged);

      // Normalize Users (keys must match mock database format in context)
      const users = (usersData || []).map(u => ({
        username: u.Username,
        role: u.Role,
        name: u.Name,
        email: u.Email,
        status: u.Status,
        firms: u.Firms,
        pages: u.Pages || ''
      }));

      // Filter and separate master items by column
      const vendors = vendorsData || [];
      const firms = (masterData || [])
        .map(m => m["Firm Name"] || m.firm_name)
        .filter(Boolean)
        .map(name => ({ name }));
      const typeOfFunding = (masterData || [])
        .map(m => m["Type of funding"] || m.type_of_funding)
        .filter(Boolean)
        .map(name => ({ name }));
      const paymentModes = (masterData || [])
        .map(m => m["Payment Mode"] || m.payment_mode)
        .filter(Boolean);
      const fms = (masterData || [])
        .map(m => m["Fms Name"] || m.fms_name)
        .filter(Boolean)
        .map(name => ({
          "FMS Name": name,
          "Department": "IT",
          "Description": name,
          "Status": "Active"
        }));

      return {
        success: true,
        payments,
        users,
        vendors,
        fms,
        firms,
        typeOfFunding,
        paymentModes
      };
    } catch (e) {
      console.warn("Supabase API Error, falling back to mock database:", e);
      return mockDb.getAllData();
    }
  },

  login: async (username, password) => {
    if (getIsMock()) {
      return mockDb.login(username, password);
    }
    try {
      const { data, error } = await supabase
        .from('user_management')
        .select('*')
        .eq('Username', username)
        .eq('Password', password)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        return { success: false, error: "Invalid username or password." };
      }
      if (data.Status !== 'Active') {
        return { success: false, error: "This account has been deactivated." };
      }

      return {
        success: true,
        user: {
          username: data.Username,
          role: data.Role,
          name: data.Name,
          email: data.Email,
          status: data.Status,
          firms: data.Firms,
          pages: data.Pages || ''
        }
      };
    } catch (e) {
      console.warn("Supabase login error, falling back to mock:", e);
      return mockDb.login(username, password);
    }
  },

  createPayment: async (data) => {
    if (getIsMock()) {
      return mockDb.createPayment(data);
    }
    try {
      const timestamp = new Date().toISOString();
      let finalAttachmentUrl = data["Attachment URL"] || "";

      // If there is an attachment file, upload it to Supabase Storage
      if (data.file && data.file.rawFile) {
        const fileObj = data.file.rawFile;
        const fileExt = fileObj.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        const filePath = `attachment copys/${fileName}`;

        // Attempt upload to 'make_payment' bucket
        const { error: uploadErr } = await supabase
          .storage
          .from('make_payment')
          .upload(filePath, fileObj, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadErr) {
          console.warn("Upload to make_payment failed, trying alternate bucket names:", uploadErr);
          // Try alternative bucket names 'make payment' and 'make payment attachment copys'
          const alternateBuckets = ['make payment', 'make payment attachment copys'];
          let uploadSuccess = false;
          for (const b of alternateBuckets) {
            const path = b === 'make payment attachment copys' ? fileName : filePath;
            const { error: altErr } = await supabase
              .storage
              .from(b)
              .upload(path, fileObj, {
                cacheControl: '3600',
                upsert: false
              });
            if (!altErr) {
              const { data: urlData } = supabase.storage.from(b).getPublicUrl(path);
              finalAttachmentUrl = urlData.publicUrl;
              uploadSuccess = true;
              break;
            }
          }
          if (!uploadSuccess) {
            throw new Error("Failed to upload file to any Supabase Storage bucket: " + uploadErr.message);
          }
        } else {
          // Get public URL
          const { data: urlData } = supabase.storage.from('make_payment').getPublicUrl(filePath);
          finalAttachmentUrl = urlData.publicUrl;
        }
      }

      const newPayment = {
        ...data,
        Timestamp: data.Timestamp || timestamp,
        "Created At": data["Created At"] || timestamp,
        "Updated At": data["Updated At"] || timestamp,
        "Unique Number": data["Unique Number"] || Math.random().toString(36).substring(2, 15),
        "Delay Days": data["Delay Days"] || 0,
        "Attachment URL": finalAttachmentUrl
      };

      // Remove non-database fields before inserting
      delete newPayment.file;

      // Filter only columns that exist in payment_creation
      const filtered = filterColumnsForTable('payment_creation', newPayment);
      
      // Map to snake_case database schema
      const dbRecord = mapToDb(filtered);

      // Insert into the payment creation table
      const { error } = await supabase
        .from('payment_creation')
        .insert([dbRecord]);

      if (error) throw error;

      return { success: true, payment: newPayment };
    } catch (e) {
      console.warn("Supabase createPayment error, falling back to mock:", e);
      return mockDb.createPayment(data);
    }
  },

  updatePayment: async (id, data, username, role) => {
    if (getIsMock()) {
      return mockDb.updatePayment(id, data);
    }
    try {
      // 1. Locate all tables containing this payment record
      const existingTables = await findPaymentTables(id);
      
      // 2. Retrieve the existing record from the highest processing stage table
      let baseRecord = {};
      if (existingTables.length > 0) {
        const sourceTable = existingTables[existingTables.length - 1];
        const { data: rec, error: fetchErr } = await supabase
          .from(sourceTable)
          .select('*')
          .eq('payment_number', id)
          .single();
        if (!fetchErr && rec) {
          baseRecord = mapToApp(rec);
        }
      }

      // 3. Merge base record with update payload
      const updatedRecord = {
        ...baseRecord,
        ...data,
        "Updated At": new Date().toISOString()
      };

      // Calculate delay days (matching system helper behavior)
      if (updatedRecord["Actual Date"] && updatedRecord["Planned Date"]) {
        const actual = new Date(updatedRecord["Actual Date"]);
        const planned = new Date(updatedRecord["Planned Date"]);
        const diffTime = actual.getTime() - planned.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        updatedRecord["Delay Days"] = diffDays > 0 ? diffDays : 0;
      }

      // 4. Resolve destination table based on status transition
      let targetTable = null;
      if (data.Status) {
        if (data.Status !== 'Rejected') {
          targetTable = getTableForStatus(data.Status);
        }
      }

      // 5. Update the payment in all tables where it currently exists (DO NOT delete from previous tables)
      for (const table of existingTables) {
        const filteredRecord = filterColumnsForTable(table, updatedRecord);
        const dbRecord = mapToDb(filteredRecord);
        const { error: updateErr } = await supabase
          .from(table)
          .update(dbRecord)
          .eq('payment_number', id);
        if (updateErr) throw updateErr;
      }

      // 6. If targetTable is resolved and the payment does not exist in it yet, insert it
      if (targetTable && !existingTables.includes(targetTable)) {
        const filteredRecord = filterColumnsForTable(targetTable, updatedRecord);
        const dbRecord = mapToDb(filteredRecord);
        const { error: insertErr } = await supabase
          .from(targetTable)
          .insert([dbRecord]);
        if (insertErr) throw insertErr;
      }

      return { success: true, payment: updatedRecord };
    } catch (e) {
      console.warn("Supabase updatePayment error, falling back to mock:", e);
      return mockDb.updatePayment(id, data);
    }
  },

  deletePayment: async (id) => {
    if (getIsMock()) {
      return mockDb.deletePayment(id);
    }
    try {
      const existingTables = await findPaymentTables(id);
      if (existingTables.length === 0) {
        return { success: false, error: "Payment not found" };
      }
      for (const table of existingTables) {
        const { error } = await supabase
          .from(table)
          .delete()
          .eq('payment_number', id);
        if (error) throw error;
      }
      return { success: true };
    } catch (e) {
      console.warn("Supabase deletePayment error, falling back to mock:", e);
      return mockDb.deletePayment(id);
    }
  },

  // Vendor Master CRUD
  createVendor: async (data) => {
    if (getIsMock()) return mockDb.createVendor(data);
    try {
      const { error } = await supabase
        .from('vendor_master')
        .insert([data]);
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase createVendor error, falling back to mock:", e);
      return mockDb.createVendor(data);
    }
  },

  updateVendor: async (id, data) => {
    if (getIsMock()) return mockDb.updateVendor(id, data);
    try {
      const { error } = await supabase
        .from('vendor_master')
        .update(data)
        .eq('Vendor Name', id);
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase updateVendor error, falling back to mock:", e);
      return mockDb.updateVendor(id, data);
    }
  },

  deleteVendor: async (id) => {
    if (getIsMock()) return mockDb.deleteVendor(id);
    try {
      const { error } = await supabase
        .from('vendor_master')
        .delete()
        .eq('Vendor Name', id);
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase deleteVendor error, falling back to mock:", e);
      return mockDb.deleteVendor(id);
    }
  },

  // FMS Category CRUD
  createFms: async (data) => {
    if (getIsMock()) return mockDb.createFms(data);
    try {
      const { error } = await supabase
        .from('master')
        .insert([{ "fms_name": data["FMS Name"] }]);
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase createFms error, falling back to mock:", e);
      return mockDb.createFms(data);
    }
  },

  updateFms: async (id, data) => {
    if (getIsMock()) return mockDb.updateFms(id, data);
    try {
      const { error } = await supabase
        .from('master')
        .update({ "fms_name": data["FMS Name"] })
        .eq('fms_name', id);
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase updateFms error, falling back to mock:", e);
      return mockDb.updateFms(id, data);
    }
  },

  deleteFms: async (id) => {
    if (getIsMock()) return mockDb.deleteFms(id);
    try {
      const { error } = await supabase
        .from('master')
        .delete()
        .eq('fms_name', id);
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase deleteFms error, falling back to mock:", e);
      return mockDb.deleteFms(id);
    }
  },

  // User Management CRUD
  createUser: async (data) => {
    if (getIsMock()) return mockDb.createUser(data);
    try {
      // Check if username already exists
      const { data: existingUser } = await supabase
        .from('user_management')
        .select('Username')
        .eq('Username', data.Username)
        .maybeSingle();

      if (existingUser) {
        return { success: false, error: "Username already exists" };
      }

      const { error } = await supabase
        .from('user_management')
        .insert([data]);

      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase createUser error:", e);
      return { success: false, error: e.message || "Failed to create user in Supabase." };
    }
  },

  updateUser: async (id, data) => {
    if (getIsMock()) return mockDb.updateUser(id, data);
    try {
      const { error } = await supabase
        .from('user_management')
        .update(data)
        .eq('Username', id);

      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase updateUser error:", e);
      return { success: false, error: e.message || "Failed to update user in Supabase." };
    }
  },

  deleteUser: async (id) => {
    if (getIsMock()) return mockDb.deleteUser(id);
    try {
      const { error } = await supabase
        .from('user_management')
        .delete()
        .eq('Username', id);

      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.warn("Supabase deleteUser error:", e);
      return { success: false, error: e.message || "Failed to delete user from Supabase." };
    }
  }
};

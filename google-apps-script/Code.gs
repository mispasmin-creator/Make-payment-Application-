/**
 * Payment Management System - Google Apps Script Backend
 */

function doGet(e) {
  var response = checkInitAndGetData(e);
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var response;
  try {
    var rawData = e.postData.contents;
    var payload = JSON.parse(rawData);
    response = handlePostAction(payload);
  } catch (error) {
    response = { success: false, error: error.message };
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function getPaymentsSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName("Fms") || ss.getSheetByName("FMS") || ss.getSheetByName("Payments");
}

function getUsersSheetName() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Login")) return "Login";
  if (ss.getSheetByName("Users")) return "Users";
  return "Login";
}

function getMasterSheetName() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Master")) return "Master";
  if (ss.getSheetByName("FMS Master")) return "FMS Master";
  return "Master";
}

// Ensure sheets exist and return all data
// Helper to normalize user object from any spreadsheet format to standard frontend object format
function normalizeUser(u) {
  var username = u.Username || u["User Name"] || "";
  var password = u.Password || "";
  var role = u.Role || "";
  var name = u.Name || u["Name"] || username; // Default to username if Name is missing
  var email = u.Email || u["Email"] || (username ? String(username).toLowerCase() + "@company.com" : "");
  var status = u.Status || u["Status"] || "Active"; // Default to Active if Status is missing
  var firms = u.Firms || u["Firm Name"] || "";
  
  return {
    Username: username,
    Password: password,
    Role: role,
    Name: name,
    Email: email,
    Status: status,
    Firms: firms
  };
}

function checkInitAndGetData(e) {
  var action = e && e.parameter && e.parameter.action;
  
  if (action === "getPayments") {
    return { success: true, payments: readPaymentsFromSheet() };
  } else if (action === "getUsers") {
    return { success: true, users: readSheetData(getUsersSheetName()) };
  } else if (action === "getVendors") {
    return { success: true, vendors: readSheetData("Vendor Master") };
  } else if (action === "getFms") {
    return { success: true, fms: readSheetData(getMasterSheetName()) };
  }
  
  // Default: Get all data
  return {
    success: true,
    payments: readPaymentsFromSheet(),
    users: readSheetData(getUsersSheetName()).map(function(u) {
      var norm = normalizeUser(u);
      // Don't send passwords to frontend for security
      return { 
        username: norm.Username, 
        role: norm.Role, 
        name: norm.Name, 
        email: norm.Email, 
        status: norm.Status,
        firms: norm.Firms
      };
    }),
    vendors: readSheetData("Vendor Master"),
    fms: readSheetData(getMasterSheetName())
  };
}

// Router for POST Actions
function handlePostAction(payload) {
  var action = payload.action;
  
  switch(action) {
    case "login":
      return handleLogin(payload.username, payload.password);
      
    case "createPayment":
      return createPayment(payload.data);
      
    case "updatePayment":
      return updatePayment(payload.id, payload.data, payload.username, payload.role);
      
    case "deletePayment":
      return deletePayment(payload.id);
      
    // Vendor CRUD
    case "createVendor":
      return insertRow("Vendor Master", payload.data);
    case "updateVendor":
      return updateRow("Vendor Master", "Vendor Name", payload.id, payload.data);
    case "deleteVendor":
      return deleteRow("Vendor Master", "Vendor Name", payload.id);
      
    // FMS CRUD
    case "createFms":
      return insertRow(getMasterSheetName(), payload.data);
    case "updateFms":
      return updateRow(getMasterSheetName(), "FMS Name", payload.id, payload.data);
    case "deleteFms":
      return deleteRow(getMasterSheetName(), "FMS Name", payload.id);
      
    // User CRUD
    case "createUser":
      return insertRow(getUsersSheetName(), payload.data);
    case "updateUser":
      return updateRow(getUsersSheetName(), "Username", payload.id, payload.data);
    case "deleteUser":
      return deleteRow(getUsersSheetName(), "Username", payload.id);
      
    default:
      return { success: false, error: "Action '" + action + "' not recognized" };
  }
}

// Auth handler
function handleLogin(username, password) {
  var rawUsers = readSheetData(getUsersSheetName());
  for (var i = 0; i < rawUsers.length; i++) {
    var u = normalizeUser(rawUsers[i]);
    if (String(u.Username).toLowerCase() === String(username).toLowerCase() && String(u.Password) === String(password)) {
      if (String(u.Status).toLowerCase() !== "active") {
        return { success: false, error: "This account has been deactivated." };
      }
      return {
        success: true,
        user: {
          username: u.Username,
          role: u.Role,
          name: u.Name,
          email: u.Email,
          status: u.Status
        }
      };
    }
  }
  return { success: false, error: "Invalid username or password." };
}

// Read sheet helper (Default reads starting from Row 1)
function readSheetData(sheetName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  
  var headers = values[0];
  var result = [];
  
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var headerVal = headers[c];
      var cellVal = row[c];
      
      if (cellVal instanceof Date) {
        obj[headerVal] = cellVal.toISOString();
      } else {
        obj[headerVal] = cellVal;
      }
    }
    result.push(obj);
  }
  return result;
}

// Map Sheet Row to Payment Object for Frontend
function mapRowToPayment(row, headers) {
  var p = {};
  
  // Set default values for React app fields
  p["Checker"] = "";
  p["Approver"] = "";
  p["Payment Mode"] = "NEFT";
  p["Planned Date"] = "";
  p["Actual Date"] = "";
  p["Delay Days"] = 0;
  p["Priority"] = "Medium";
  p["Department"] = "IT";
  p["Required Date"] = "";
  p["Supporting Documents"] = "Invoice";
  p["Checker Remarks"] = "";
  p["Approver Remarks"] = "";
  p["Finance Remarks"] = "";
  p["Approval History"] = "[]";
  p["Actual 2"] = "";
  p["Status2"] = "";
  p["Remarks 2"] = "";
  p["Actual3"] = "";
  p["Time Delay3"] = 0;
  p["Planned 3"] = "";
  p["Actual 4"] = "";
  p["Time Delay 4"] = 0;
  p["Planned 4"] = "";
  
  for (var c = 0; c < headers.length; c++) {
    var h = headers[c];
    var val = row[c];
    if (val instanceof Date) {
      val = val.toISOString();
    }
    
    if (h === "Timestamp") p["Timestamp"] = val;
    else if (h === "AP-Payment Number") p["Payment Number"] = val;
    else if (h === "Firm Name") p["Firm Name"] = val;
    else if (h === "Status") p["Status"] = val;
    else if (h === "Unique Number") p["Unique Number"] = val;
    else if (h === "Fms Name") p["FMS Name"] = val;
    else if (h === "Pay To") p["Pay To"] = val;
    else if (h === "Amount To Be Paid") p["Amount"] = Number(val) || 0;
    else if (h === "Remarks" && c === 8) p["Remarks"] = val;
    else if (h === "Any Attachments") p["Attachment URL"] = val;
  }

  // Map specific columns by index explicitly to support columns K (10) through R (17)
  if (row.length > 10) {
    p["Reason"] = row[10] || ""; // Column K
    p["Approval Status"] = row[11] || ""; // Column L
    p["Type of funding"] = row[12] || ""; // Column M
    p["Funding Remarks"] = row[13] || ""; // Column N
    if (row[14]) {
      p["Planned Date"] = row[14] instanceof Date ? row[14].toISOString() : String(row[14]); // Column O (Planned 1)
    }
    if (row[15]) {
      p["Actual Date"] = row[15] instanceof Date ? row[15].toISOString() : String(row[15]); // Column P (Actual 1)
    }
    p["Delay Days"] = Number(row[16]) || 0; // Column Q (Delay 1)
    p["Status 1"] = row[17] || ""; // Column R (Status 1)
  }

  // Map columns T (19), V (21), and W (22) for Payment Approval details
  if (row.length > 19) {
    if (row[19]) {
      p["Actual 2"] = row[19] instanceof Date ? row[19].toISOString() : String(row[19]); // Column T (Actual 2)
    }
  }
  if (row.length > 21) {
    p["Status2"] = row[21] || ""; // Column V (Status2)
  }
  if (row.length > 22) {
    p["Remarks 2"] = row[22] || ""; // Column W (Remarks 2)
  }

  // Map columns X (23), Y (24) and Z (25) for Posting details
  if (row.length > 23) {
    if (row[23]) {
      p["Planned 3"] = row[23] instanceof Date ? row[23].toISOString() : String(row[23]); // Column X (Planned 3)
    }
  }
  if (row.length > 24) {
    if (row[24]) {
      p["Actual3"] = row[24] instanceof Date ? row[24].toISOString() : String(row[24]); // Column Y (Actual3)
    }
  }
  if (row.length > 25) {
    p["Time Delay3"] = Number(row[25]) || 0; // Column Z (Time Delay3)
  }

  // Map columns AA (26), AB (27) and AC (28) for Make Payment details
  if (row.length > 26) {
    if (row[26]) {
      p["Planned 4"] = row[26] instanceof Date ? row[26].toISOString() : String(row[26]); // Column AA (Planned 4)
    }
  }
  if (row.length > 27) {
    if (row[27]) {
      p["Actual 4"] = row[27] instanceof Date ? row[27].toISOString() : String(row[27]); // Column AB (Actual 4)
    }
  }
  if (row.length > 28) {
    p["Time Delay 4"] = Number(row[28]) || 0; // Column AC (Time Delay 4)
  }
  if (row.length > 32) {
    p["Payment Mode"] = row[32] || p["Payment Mode"] || "NEFT"; // Column AG (Payment Mode)
  }

  return p;
}
 
// Map React payment data to Sheet Row array matching headers (Column A to J)
function mapPaymentToRow(data, headers) {
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i];
    var val = "";
    
    if (h === "Timestamp") val = data["Timestamp"] || new Date().toISOString();
    else if (h === "AP-Payment Number") val = data["Payment Number"] || "";
    else if (h === "Firm Name") val = data["Firm Name"] || "";
    else if (h === "Status") val = data["Status"] || "";
    else if (h === "Unique Number") val = data["Unique Number"] || "";
    else if (h === "Fms Name") val = data["FMS Name"] || "";
    else if (h === "Pay To") val = data["Pay To"] || "";
    else if (h === "Amount To Be Paid") val = data["Amount"] || "";
    else if (h === "Remarks" && i === 8) val = data["Remarks"] || "";
    else if (h === "Any Attachments") val = data["Attachment URL"] || "";
    else {
      val = "";
    }
    row.push(val);
  }
  return row;
}

// Read payments from Fms sheet (Headers in Row 6, Data starting from Row 7)
function readPaymentsFromSheet() {
  var sheet = getPaymentsSheet();
  if (!sheet) return [];
  
  var values = sheet.getDataRange().getValues();
  if (values.length <= 5) return []; // Needs at least 6 rows (5 rows offset + 1 header row)
  
  var headers = values[5]; // Row 6 (index 5)
  var result = [];
  
  for (var r = 6; r < values.length; r++) { // Data starts from Row 7 (index 6)
    // Only add if there is a payment number (skip empty rows)
    if (values[r][1]) { 
      result.push(mapRowToPayment(values[r], headers));
    }
  }
  return result;
}

// Create new payment in Fms sheet
function createPayment(data) {
  var sheet = getPaymentsSheet();
  if (!sheet) return { success: false, error: "Fms sheet not found" };
  
  // Upload attachment file to Google Drive if provided
  if (data.file && data.file.base64) {
    try {
      var folderId = "1rMdSTI_P7zdsnnUUEZeAwHYzZ0dsvo_n";
      var folder = DriveApp.getFolderById(folderId);
      var blob = Utilities.newBlob(Utilities.base64Decode(data.file.base64), data.file.type, data.file.name);
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      data["Attachment URL"] = file.getUrl();
    } catch (err) {
      data["Attachment URL"] = "Upload Error: " + err.toString();
    }
  }
  
  var values = sheet.getDataRange().getValues();
  if (values.length < 6) {
    return { success: false, error: "Payments sheet structure is invalid (headers in Row 6 not found)" };
  }
  
  var headers = values[5]; // Row 6 (index 5)
  var newRow = mapPaymentToRow(data, headers);
  
  sheet.appendRow(newRow);
  return { success: true, payment: data };
}

// Update payment in Fms sheet
function updatePayment(paymentNum, data, username, role) {
  var sheet = getPaymentsSheet();
  if (!sheet) return { success: false, error: "Fms sheet not found" };
  
  var values = sheet.getDataRange().getValues();
  if (values.length < 6) return { success: false, error: "Payments sheet structure is invalid" };
  
  var headers = values[5]; // Row 6 (index 5)
  
  var colPayNumIdx = headers.indexOf("AP-Payment Number");
  if (colPayNumIdx === -1) {
    colPayNumIdx = headers.indexOf("Payment Number");
  }
  
  var rowIdx = -1;
  // Data starts from Row 7 (index 6)
  for (var r = 6; r < values.length; r++) {
    if (String(values[r][colPayNumIdx]) === String(paymentNum)) {
      rowIdx = r + 1; // 1-based index including header
      break;
    }
  }
  
  if (rowIdx === -1) {
    return { success: false, error: "Payment not found: " + paymentNum };
  }
  
  // Write variables back
  for (var c = 0; c < headers.length; c++) {
    var h = headers[c];
    var val = undefined;
    
    if (h === "AP-Payment Number" && data["Payment Number"] !== undefined) val = data["Payment Number"];
    else if (h === "Firm Name" && data["Firm Name"] !== undefined) val = data["Firm Name"];
    else if (h === "Status" && data["Status"] !== undefined) val = data["Status"];
    else if (h === "Unique Number" && data["Unique Number"] !== undefined) val = data["Unique Number"];
    else if (h === "Fms Name" && data["FMS Name"] !== undefined) val = data["FMS Name"];
    else if (h === "Pay To" && data["Pay To"] !== undefined) val = data["Pay To"];
    else if (h === "Amount To Be Paid" && data["Amount"] !== undefined) val = data["Amount"];
    else if (h === "Remarks" && c === 8 && data["Remarks"] !== undefined) val = data["Remarks"];
    else if (h === "Any Attachments" && data["Attachment URL"] !== undefined) val = data["Attachment URL"];
    
    if (val !== undefined) {
      sheet.getRange(rowIdx, c + 1).setValue(val);
    }
  }
  
  // Update columns M, N, P, Q, R for Channel Funding specifically if provided
  if (data["Type of funding"] !== undefined) {
    sheet.getRange(rowIdx, 13).setValue(data["Type of funding"]); // Column M (Type of funding)
  }
  if (data["Funding Remarks"] !== undefined) {
    sheet.getRange(rowIdx, 14).setValue(data["Funding Remarks"]); // Column N (Remarks)
  }
  // Planned 1 is in Column O (15) which should remain blank/untouched.
  if (data["Actual"] !== undefined) {
    sheet.getRange(rowIdx, 16).setValue(data["Actual"]); // Column P (Actual 1)
  }
  if (data["Delay"] !== undefined) {
    sheet.getRange(rowIdx, 17).setValue(data["Delay"]); // Column Q (Delay 1)
  }
  if (data["StatusColP"] !== undefined) {
    sheet.getRange(rowIdx, 18).setValue(data["StatusColP"]); // Column R (Status 1)
  }
  
  // Update columns K (11) and L (12) for Payment Creation Approval specifically if provided
  if (data["Reason"] !== undefined) {
    sheet.getRange(rowIdx, 11).setValue(data["Reason"]); // Column K (Reason)
  }
  if (data["Approval Status"] !== undefined) {
    sheet.getRange(rowIdx, 12).setValue(data["Approval Status"]); // Column L (Approval Status)
  }

  // Update columns T (20), V (22), and W (23) for Payment Approval specifically if provided
  if (data["Actual 2"] !== undefined) {
    sheet.getRange(rowIdx, 20).setValue(data["Actual 2"]); // Column T (Actual 2)
  }
  if (data["Status2"] !== undefined) {
    sheet.getRange(rowIdx, 22).setValue(data["Status2"]); // Column V (Status2)
  }
  if (data["Remarks 2"] !== undefined) {
    sheet.getRange(rowIdx, 23).setValue(data["Remarks 2"]); // Column W (Remarks 2)
  }

  // Update columns Y (25) and Z (26) for Posting specifically if provided
  if (data["Actual3"] !== undefined) {
    sheet.getRange(rowIdx, 25).setValue(data["Actual3"]); // Column Y (Actual3)
  }
  if (data["Time Delay3"] !== undefined) {
    sheet.getRange(rowIdx, 26).setValue(data["Time Delay3"]); // Column Z (Time Delay3)
  }

  // Update columns AB (28), AC (29) and AG (33) for Final Payment specifically if provided
  if (data["Actual 4"] !== undefined) {
    sheet.getRange(rowIdx, 28).setValue(data["Actual 4"]); // Column AB (Actual 4)
  }
  if (data["Time Delay 4"] !== undefined) {
    sheet.getRange(rowIdx, 29).setValue(data["Time Delay 4"]); // Column AC (Time Delay 4)
  }
  if (data["Payment Mode"] !== undefined) {
    sheet.getRange(rowIdx, 33).setValue(data["Payment Mode"]); // Column AG (Payment Mode)
  }
  
  return { success: true };
}

// Delete payment
function deletePayment(paymentNum) {
  var sheet = getPaymentsSheet();
  if (!sheet) return { success: false, error: "Fms sheet not found" };
  
  var values = sheet.getDataRange().getValues();
  if (values.length < 6) return { success: false, error: "Payments sheet structure is invalid" };
  
  var headers = values[5]; // Row 6 (index 5)
  var colIdx = headers.indexOf("AP-Payment Number");
  if (colIdx === -1) {
    colIdx = headers.indexOf("Payment Number");
  }
  
  // Data starts from Row 7 (index 6)
  for (var r = 6; r < values.length; r++) {
    if (String(values[r][colIdx]) === String(paymentNum)) {
      sheet.deleteRow(r + 1);
      return { success: true };
    }
  }
  return { success: false, error: "Payment not found" };
}

// Insert Row Helper
function insertRow(sheetName, data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return { success: false, error: "Sheet not found" };
  
  var headers = sheet.getDataRange().getValues()[0];
  var newRow = [];
  
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i];
    var val = data[h];
    // Dynamic mapping for user management column naming variations
    if (val === undefined) {
      if (h === "User Name") val = data["Username"];
      else if (h === "Firm Name") val = data["Firms"];
    }
    newRow.push(val !== undefined ? val : "");
  }
  sheet.appendRow(newRow);
  return { success: true };
}

// Update Row Helper
function updateRow(sheetName, idColName, idValue, data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return { success: false, error: "Sheet not found" };
  
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var colIdx = headers.indexOf(idColName);
  // Dynamic mapping for user management column naming variations
  if (colIdx === -1 && idColName === "Username") {
    colIdx = headers.indexOf("User Name");
  }
  
  for (var r = 1; r < values.length; r++) {
    if (String(values[r][colIdx]).toLowerCase() === String(idValue).toLowerCase()) {
      var rowNum = r + 1;
      for (var c = 0; c < headers.length; c++) {
        var h = headers[c];
        var val = data[h];
        // Dynamic mapping for user management column naming variations
        if (val === undefined) {
          if (h === "User Name") val = data["Username"];
          else if (h === "Firm Name") val = data["Firms"];
        }
        if (val !== undefined) {
          sheet.getRange(rowNum, c + 1).setValue(val);
        }
      }
      return { success: true };
    }
  }
  return { success: false, error: "Record not found" };
}

// Delete Row Helper
function deleteRow(sheetName, idColName, idValue) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return { success: false, error: "Sheet not found" };
  
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var colIdx = headers.indexOf(idColName);
  // Dynamic mapping for user management column naming variations
  if (colIdx === -1 && idColName === "Username") {
    colIdx = headers.indexOf("User Name");
  }
  
  for (var r = 1; r < values.length; r++) {
    if (String(values[r][colIdx]).toLowerCase() === String(idValue).toLowerCase()) {
      sheet.deleteRow(r + 1);
      return { success: true };
    }
  }
  return { success: false, error: "Record not found" };
}

// UUID helper
function generateUUID() {
  return Utilities.getUuid();
}

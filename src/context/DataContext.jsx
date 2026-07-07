import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { calculateDelayDays } from '../utils/helpers';

const DataContext = createContext(null);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [fms, setFms] = useState([]);
  const [firms, setFirms] = useState([]);
  const [typeOfFunding, setTypeOfFunding] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [users, setUsers] = useState([]); // Loaded only for admin
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load all database items on mount/login
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.getAllData();
      if (res.success) {
        setPayments(res.payments || []);
        setVendors(res.vendors || []);
        setFms(res.fms || []);
        setFirms(res.firms || []);
        setTypeOfFunding(res.typeOfFunding || []);
        setPaymentModes(res.paymentModes || []);
        
        if (res.users) {
          setUsers(res.users);
        }
      }
    } catch (err) {
      console.error("Failed to load PMS data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Load local activities
    const savedLogs = localStorage.getItem('pms_activities');
    if (savedLogs) {
      setActivities(JSON.parse(savedLogs));
    }
    
    // Load local notifications
    const savedNotes = localStorage.getItem('pms_notifications');
    if (savedNotes) {
      setNotifications(JSON.parse(savedNotes));
    }
  }, [user]);

  // Log user activity
  const logActivity = (action, details) => {
    const timestamp = new Date().toISOString();
    const newLog = {
      id: Math.random().toString(36).substring(2, 9),
      Timestamp: timestamp,
      Username: user ? (user.username || user.Username || 'System') : 'System',
      Name: user ? (user.name || user.Name || 'System') : 'System',
      Role: user ? (user.role || user.Role || 'System') : 'System',
      Action: action,
      Details: details
    };
    
    setActivities(prev => {
      const updated = [newLog, ...prev].slice(0, 500); // Cap at 500 logs
      localStorage.setItem('pms_activities', JSON.stringify(updated));
      return updated;
    });
  };

  // Dispatch a global notification
  const addNotification = (title, message, targetRoles) => {
    const timestamp = new Date().toISOString();
    const newNote = {
      id: Math.random().toString(36).substring(2, 9),
      Title: title,
      Message: message,
      Roles: targetRoles, // Array of roles that should see this
      Timestamp: timestamp,
      Read: false
    };

    setNotifications(prev => {
      const updated = [newNote, ...prev];
      localStorage.setItem('pms_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem('pms_notifications');
  };

  const markNotificationAsRead = (id) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, Read: true } : n);
      localStorage.setItem('pms_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  // PAYMENT WRITING
  const addPayment = async (paymentData) => {
    try {
      const defaultTimeline = [{
        title: (paymentData.Status === 'Draft' || paymentData.Status === 'No') ? "Payment Request Created" : "Payment Request Submitted",
        user: `${user?.name || user?.Name || 'Unknown'} (${user?.role || user?.Role || 'Unknown'})`,
        timestamp: new Date().toISOString(),
        comment: paymentData.Remarks || "No remarks entered"
      }];
      
      const pData = {
        ...paymentData,
        "Created By": user.username,
        "Approval History": JSON.stringify(defaultTimeline)
      };

      const res = await api.createPayment(pData);
      if (res.success) {
        logActivity(
          (paymentData.Status === 'Draft' || paymentData.Status === 'No') ? "Save Draft" : "Submit Payment", 
          `Created payment request ${paymentData["Payment Number"]} for ${paymentData["Pay To"]} of Amount ₹${paymentData.Amount}`
        );
        
        if (paymentData.Status === 'Submitted' || paymentData.Status === 'Yes') {
          addNotification(
            "New Payment Submitted",
            `Payment ${paymentData["Payment Number"]} requires Checker Review.`,
            ["Checker", "Admin"]
          );
        }
        
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  // PAYMENT WORKFLOW TRANSITIONS
  const updatePaymentWorkflow = async (paymentNum, newStatus, actionComment = '', financeDetails = {}) => {
    try {
      const payment = payments.find(p => p["Payment Number"] === paymentNum);
      if (!payment) return { success: false, error: "Payment not found" };

      // Reconstruct approval timeline
      let timeline = [];
      try {
        timeline = JSON.parse(payment["Approval History"] || '[]');
      } catch (e) {}

      let actionTitle = "";
      let targetNotificationRoles = [];
      let notificationMsg = "";
      
      switch (newStatus) {
        case "Submitted":
          actionTitle = "Payment Submitted";
          targetNotificationRoles = ["Checker", "Admin"];
          notificationMsg = `Payment ${paymentNum} has been submitted for Checker review.`;
          break;
        case "Approved for Funding":
          actionTitle = "Approved for Funding";
          targetNotificationRoles = ["Finance", "Admin"];
          notificationMsg = `Payment ${paymentNum} approved and sent to Channel Funding.`;
          break;
        case "Checker Review":
          actionTitle = "Checker Approved";
          targetNotificationRoles = ["Approver", "Admin"];
          notificationMsg = `Payment ${paymentNum} verified by Checker and requires Approver review.`;
          break;
        case "Approver Review":
          actionTitle = "Approver Approved";
          targetNotificationRoles = ["Finance", "Admin"];
          notificationMsg = `Payment ${paymentNum} approved and sent to Finance for processing.`;
          break;
        case "Payment Completed":
          actionTitle = "Finance Processed & Completed";
          targetNotificationRoles = ["Maker", "Admin"];
          notificationMsg = `Payment ${paymentNum} has been completed and transferred.`;
          break;
        case "Rejected":
          actionTitle = `Rejected by ${user.role}`;
          targetNotificationRoles = ["Maker", "Admin"];
          notificationMsg = `Payment ${paymentNum} was rejected. Reason: ${actionComment}`;
          break;
        default:
          actionTitle = `Status updated to ${newStatus}`;
      }

      timeline.push({
        title: actionTitle,
        user: `${user.name} (${user.role})`,
        timestamp: new Date().toISOString(),
        comment: actionComment || "No comment entered"
      });

      const updatedFields = {
        Status: newStatus,
        "Approval History": JSON.stringify(timeline),
        "Updated At": new Date().toISOString()
      };

      if (newStatus === "Approved for Funding") {
        updatedFields["Reason"] = actionComment || "";
        updatedFields["Approval Status"] = "Approved for Funding";
      }

      if (newStatus === "Channel Funded") {
        const actualDate = new Date().toISOString().split('T')[0];
        const delayDays = calculateDelayDays(payment["Planned Date"], new Date().toISOString());

        updatedFields["Type of funding"] = financeDetails["Funding Channel"] || "";
        updatedFields["Funding Remarks"] = financeDetails["Funding Remarks"] || actionComment || "";
        updatedFields["Actual"] = actualDate;
        updatedFields["Delay"] = delayDays;
        updatedFields["StatusColP"] = "Channel Funded";
      }

      if (newStatus === "Approved" || newStatus === "Rejected") {
        if (payment.Status === "Channel Funded") {
          updatedFields["Actual 2"] = new Date().toISOString().split('T')[0];
          updatedFields["Status2"] = newStatus;
          updatedFields["Remarks 2"] = actionComment || (newStatus === "Approved" ? "Approved" : "Rejected");
        }
      }

      if (newStatus === "Posted" || newStatus === "Rejected") {
        if (payment.Status === "Approved") {
          updatedFields["Actual3"] = new Date().toISOString().split('T')[0];
          updatedFields["Time Delay3"] = calculateDelayDays(payment["Planned 3"] || payment["Planned Date"], new Date().toISOString());
        }
      }

      if (newStatus === "Payment Completed" || newStatus === "Rejected") {
        if (payment.Status === "Posted") {
          updatedFields["Actual 4"] = new Date().toISOString().split('T')[0];
          updatedFields["Time Delay 4"] = calculateDelayDays(payment["Planned 4"] || payment["Planned Date"], new Date().toISOString());
          if (newStatus === "Payment Completed") {
            updatedFields["Payment Mode"] = financeDetails.paymentMode || financeDetails["Payment Mode"] || payment["Payment Mode"] || "NEFT";
          }
        }
      }

      if (user.role === 'Checker') {
        updatedFields.Checker = user.name;
        updatedFields["Checker Remarks"] = actionComment;
      } else if (user.role === 'Approver') {
        updatedFields.Approver = user.name;
        updatedFields["Approver Remarks"] = actionComment;
      } else if (user.role === 'Finance') {
        updatedFields["Finance Remarks"] = actionComment;
        if (newStatus === "Payment Completed") {
          updatedFields["Actual Date"] = financeDetails.actualDate || new Date().toISOString();
          updatedFields["Payment Mode"] = financeDetails.paymentMode || payment["Payment Mode"];
          
          // Compute Delay Days
          if (payment["Planned Date"]) {
            updatedFields["Delay Days"] = calculateDelayDays(payment["Planned Date"], updatedFields["Actual Date"]);
          }
        }
      }

      const res = await api.updatePayment(paymentNum, updatedFields, user.username, user.role);
      if (res.success) {
        logActivity(actionTitle, `Moved payment ${paymentNum} to status: ${newStatus}`);
        addNotification(actionTitle, notificationMsg, targetNotificationRoles);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const deletePayment = async (paymentNum) => {
    try {
      const res = await api.deletePayment(paymentNum);
      if (res.success) {
        logActivity("Delete Payment", `Deleted payment request draft ${paymentNum}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  // VENDOR CRUD Operations
  const addVendor = async (vendorData) => {
    try {
      const res = await api.createVendor(vendorData);
      if (res.success) {
        logActivity("Create Vendor", `Added vendor: ${vendorData["Vendor Name"]}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const editVendor = async (originalName, vendorData) => {
    try {
      const res = await api.updateVendor(originalName, vendorData);
      if (res.success) {
        logActivity("Update Vendor", `Modified vendor: ${originalName}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const deleteVendor = async (name) => {
    try {
      const res = await api.deleteVendor(name);
      if (res.success) {
        logActivity("Delete Vendor", `Removed vendor: ${name}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  // FMS CRUD Operations
  const addFms = async (fmsData) => {
    try {
      const res = await api.createFms(fmsData);
      if (res.success) {
        logActivity("Create FMS Category", `Added FMS category: ${fmsData["FMS Name"]}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const editFms = async (originalName, fmsData) => {
    try {
      const res = await api.updateFms(originalName, fmsData);
      if (res.success) {
        logActivity("Update FMS Category", `Modified FMS category: ${originalName}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const deleteFms = async (name) => {
    try {
      const res = await api.deleteFms(name);
      if (res.success) {
        logActivity("Delete FMS Category", `Removed FMS category: ${name}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  // USER CRUD Operations (Admin only)
  const addUser = async (userData) => {
    try {
      const res = await api.createUser(userData);
      if (res.success) {
        logActivity("Create User", `Added user: ${userData.Username}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const editUser = async (username, userData) => {
    try {
      const res = await api.updateUser(username, userData);
      if (res.success) {
        logActivity("Update User", `Modified user details for: ${username}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const deleteUser = async (username) => {
    try {
      const res = await api.deleteUser(username);
      if (res.success) {
        logActivity("Delete User", `Removed user: ${username}`);
        await fetchData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const value = {
    payments,
    vendors,
    fms,
    firms,
    typeOfFunding,
    paymentModes,
    users,
    activities,
    notifications,
    loading,
    refreshData: fetchData,
    logActivity,
    addPayment,
    updatePaymentWorkflow,
    deletePayment,
    addVendor,
    editVendor,
    deleteVendor,
    addFms,
    editFms,
    deleteFms,
    addUser,
    editUser,
    deleteUser,
    markNotificationAsRead,
    clearNotifications
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

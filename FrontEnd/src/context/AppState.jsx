import { useState, useEffect } from "react";
import AppContext from "./Appcontext";
import api from "../api/axios";
import BatchStudents from "../pages/admin/BtachStudent";

const AppState = ({ children }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  // 🔁 Restore & verify admin on refresh
  useEffect(() => {
    const storedToken = localStorage.getItem("eazytech_token");

    if (storedToken) {
      verifyAdmin(storedToken);
    }
  }, []);

  // 🔐 Verify admin token
  const verifyAdmin = async (storedToken) => {
    try {
      const res = await api.get("/auth/admin/verify", {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });

      if (!res.data.success) {
        logout();
        return;
      }

      setToken(storedToken);
      setIsVerified(true);
      await getAdminProfile(storedToken);
    } catch (err) {
      logout();
    }
  };

  // 🔐 Admin login
  const login = async (username, password) => {
    setLoading(true);

    try {
      const res = await api.post("/auth/admin/login", {
        username,
        password,
      });

      const data = res.data;

      if (!data.success) {
        setLoading(false);
        return {
          success: false,
          message: data.message || "Access denied",
        };
      }

      localStorage.setItem("eazytech_token", data.token);
      setToken(data.token);
      setIsVerified(true);
      const storedToken = data.token;
      await getAdminProfile(storedToken);

      setLoading(false);
      return {
        success: true,
        message: data.message || "Login successful",
      };
    } catch (err) {
      setLoading(false);
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // 🚪 Logout
  const logout = () => {
    setToken(null);
    setIsVerified(false);
    localStorage.removeItem("eazytech_token");
  };

  //Create Stream
  const createStream = async (name) => {
    try {
      const res = await api.post(
        "/streams",
        { name },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.data.success) {
        return {
          success: false,
          message: res.data.message || "Failed to create stream",
        };
      }

      return {
        success: true,
        message: "Stream created successfully",
        stream: res.data.stream,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // FETCH STREAMS
  const getStreams = async () => {
    try {
      const res = await api.get("/streams", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.data.success) {
        return {
          success: false,
          message: "Failed to fetch streams",
        };
      }

      return {
        success: true,
        streams: res.data.data,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // UPDATE STREAM
  const updateStream = async (id, name) => {
    try {
      const res = await api.put(
        `/streams/${id}`,
        { name },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.data.success) {
        return { success: false, message: "Failed to update stream" };
      }

      return {
        success: true,
        message: "Stream updated successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // DELETE STREAM
  const deleteStream = async (id) => {
    try {
      const res = await api.delete(`/streams/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.data.success) {
        return { success: false, message: "Failed to delete stream" };
      }

      return {
        success: true,
        message: "Stream deleted successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // CREATE STANDARD
  const createStandard = async (payload) => {
    try {
      const res = await api.post("/standrad", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.data.success) {
        return {
          success: false,
          message: res.data.message || "Failed to create standard",
        };
      }

      return {
        success: true,
        message: "Standard created successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // GET STANDARDS
  const getStandards = async () => {
    try {
      const res = await api.get("/standrad", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: "Failed to fetch standards" };
      }

      return {
        success: true,
        standards: res.data.data,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // UPDATE STANDARD
  const updateStandard = async (id, payload) => {
    try {
      const res = await api.put(`/standrad/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: "Standard updated successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // DELETE STANDARD
  const deleteStandard = async (id) => {
    try {
      const res = await api.delete(`/standrad/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: "Standard deleted successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // CREATE SUBJECT
  const createSubject = async (payload) => {
    try {
      const res = await api.post("/subjects", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: "Subject created successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // GET SUBJECTS
  const getSubjects = async () => {
    try {
      const res = await api.get("/subjects", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false };
      }

      return {
        success: true,
        subjects: res.data.data,
      };
    } catch {
      return { success: false };
    }
  };

  // UPDATE SUBJECT
  const updateSubject = async (id, payload) => {
    try {
      const res = await api.put(`/subjects/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: "Subject updated successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // DELETE SUBJECT
  const deleteSubject = async (id) => {
    try {
      const res = await api.delete(`/subjects/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: "Subject deleted successfully",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // CREATE BATCH
  const createBatch = async (payload) => {
    try {
      const res = await api.post("/batch", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: res.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // GET ALL BATCHES (ADMIN)
  const getAllBatches = async () => {
    try {
      const res = await api.get("/batch/all", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false };
      }

      return {
        success: true,
        batches: res.data.batches,
      };
    } catch {
      return { success: false };
    }
  };

  // UPDATE BATCH
  const updateBatch = async (id, payload) => {
    try {
      const res = await api.put(`/batch/update/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: res.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };
  // TOGGLE BATCH STATUS (ACTIVATE / DEACTIVATE)
  const disableBatch = async (id, is_active) => {
    console.log(`id : ${id} is_active : ${is_active}`);
    try {
      const res = await api.patch(
        `/batch/${id}`,
        { is_active },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return res.data;
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Server error",
      };
    }
  };

  // ======================= USERS =======================

  // CREATE USER (ADMIN)
  const createUser = async (payload) => {
    try {
      const res = await api.post("/admin/users/create", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        message: res.data.message,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to create user",
      };
    }
  };

  // GET ALL USERS (ADMIN)
  const getAllUsers = async () => {
    try {
      const res = await api.get("/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        users: res.data.users,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to fetch users",
      };
    }
  };

  // GET USER BY ID
  const getUserById = async (id) => {
    try {
      const res = await api.get(`/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "User not found",
      };
    }
  };

  // UPDATE USER (ADMIN / SELF)
  const updateUser = async (id, payload) => {
    try {
      const res = await api.put(`/admin/users/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        message: res.data.message,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update user",
      };
    }
  };

  // TOGGLE USER STATUS (ACTIVATE / DEACTIVATE)
  // PATCH with { status: "active" | "inactive" }
  const toggleUserStatus = async (id, status) => {
    try {
      const res = await api.patch(
        `/admin/users/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      return {
        success: true,
        message: res.data.message,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update status",
      };
    }
  };

  // ======================= TIMETABLE =======================

  // GET TIMETABLE BY BATCH
  const getTimetableByBatch = async (batch_id) => {
    try {
      const res = await api.get(`/timetables/batch/${batch_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("response :", res.data);
      return {
        success: true,
        timetable: res.data.timetable,
      };
    } catch (err) {
      if (err.response?.status === 404) {
        return { success: false, notFound: true };
      }

      return {
        success: false,
        message: err.response?.data?.message || "Failed to fetch timetable",
      };
    }
  };

  // CREATE TIMETABLE
  const createTimetable = async (payload) => {
    console.log(payload);
    try {
      const res = await api.post("/timetables", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        message: res.data.message,
        timetable: res.data.timetable,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to create timetable",
      };
    }
  };

  // UPDATE FULL TIMETABLE
  const updateTimetable = async (id, days) => {
    try {
      const res = await api.put(
        `/timetables/${id}`,
        { days },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      return {
        success: true,
        message: res.data.message,
        timetable: res.data.timetable,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update timetable",
      };
    }
  };

  // DELETE TIMETABLE
  const deleteTimetable = async (id) => {
    try {
      const res = await api.delete(`/timetables/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        message: res.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to delete timetable",
      };
    }
  };

  const [admin, setAdmin] = useState(null);

  // 🔍 FETCH LOGGED-IN ADMIN DETAILS
  const getAdminProfile = async (storedToken) => {
    console.log("run");
    try {
      const res = await api.get("/user/me", {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });

      console.log(res.data);
      if (res.data.success) {
        setAdmin(res.data.user);

        return { success: true, admin: res.data.user };
      }

      return { success: false };
    } catch (err) {
      return { success: false };
    }
  };

  const updateMyProfile = async (formData) => {
    try {
      const res = await api.put("/user/me", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      // 🔥 UPDATE ADMIN STATE IMMEDIATELY
      setAdmin(res.data.user);

      return {
        success: true,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Update failed",
      };
    }
  };

  // InQuiry

  //Create Inquiry
  const createInquiry = async (formData) => {
    try {
      const res = await api.post("/inquiries", formData);

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        inquiry: res.data.inquiry,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to send inquiry",
      };
    }
  };

  /* ================= GET INQUIRY BY ID ================= */
  const getInquiryById = async (id) => {
    try {
      const res = await api.get(`/inquiries/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        inquiry: res.data.inquiry,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to load inquiry",
      };
    }
  };

  //Get All Inquiry
  const getAllInquiries = async () => {
    try {
      const res = await api.get("/inquiries", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        inquiries: res.data.inquiries,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to load inquiries",
      };
    }
  };

  //Update Inquiry
  const updateInquiryStatus = async (id, status) => {
    try {
      const res = await api.put(
        `/inquiries/${id}/resolve`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        inquiry: res.data.inquiry,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update status",
      };
    }
  };

  //Delete Inquiry
  const deleteInquiry = async (id) => {
    try {
      const res = await api.delete(`/inquiries/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        message: res.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to delete inquiry",
      };
    }
  };

  //Get Pending Inquiry Count
  const [pendingInboxCount, setPendingInboxCount] = useState(0);
  const getInboxPendingCount = async () => {
    try {
      const res = await api.get("/inbox/pending-count", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.success) {
        console.log(res.data);
        setPendingInboxCount(res.data.count);
      }
    } catch (err) {
      console.log("Inbox count error", err);
    }
  };

  //Get Batch  By Id

  const getBatchById = async (id) => {
    try {
      const res = await api.get(`/batch/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return { success: true, batch: res.data.batch };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to load batch",
      };
    }
  };

  //Get Studennt Of Batch
  const getStudentsOfBatch = async (batchId) => {
    try {
      const res = await api.get(`/batch/${batchId}/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.data.success) {
        return { success: false, message: res.data.message };
      }

      return {
        success: true,
        students: res.data.students,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to load students",
      };
    }
  };

  const assignStudentsToBatch = async (batchId, studentIds) => {
    try {
      const res = await api.put(
        `/batch/assign-students/${batchId}`,
        { student_ids: studentIds },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      return res.data.success
        ? { success: true, ...res.data }
        : { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Assign failed",
      };
    }
  };

  const removeStudentFromBatch = async (studentId) => {
    try {
      const res = await api.put(
        `/batch/remove-from-batch/${studentId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.data.success) {
        return {
          success: false,
          message: res.data.message,
        };
      }

      return {
        success: true,
        message: res.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message || "Failed to remove student from batch",
      };
    }
  };

  /* ================= ADMIN NOTES ================= */
  const getAllNotesAdmin = async () => {
    try {
      const res = await api.get("/notes", {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        notes: res.data.notes,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to load notes",
      };
    }
  };

  const deleteNoteAdmin = async (noteId) => {
    try {
      const res = await api.delete(`/notes/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return {
        success: true,
        message: res.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to delete note",
      };
    }
  };

  /* ================= REPORTS ================= */

  const getAllReports = async () => {
    try {
      const res = await api.get("/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to fetch reports",
      };
    }
  };

  const updateReport = async (id, payload) => {
    try {
      const res = await api.put(`/reports/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update report",
      };
    }
  };

  const deleteReport = async (id) => {
    try {
      const res = await api.delete(`/reports/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to delete report",
      };
    }
  };

 /* ================= FORGOT PASSWORD ================= */

const getAllForgotRequests = async () => {
  try {
    const res = await api.get("/forgot-password", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    return { success: false, message: "Failed to load requests" };
  }
};

const getForgotRequestById = async (id) => {
  try {
    const res = await api.get(`/forgot-password/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    return { success: false, message: "Failed to load request" };
  }
};

const resetUserPassword = async (id, newPassword) => {
  try {
    const res = await api.put(
      `/forgot-password/${id}`,
      { newPassword },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.data;
  } catch (err) {
    return {
      success: false,
      message: err.response?.data?.message || "Failed",
    };
  }
};

// ======================= ADMIN QUIZZES =======================

const [adminQuizzes, setAdminQuizzes] = useState([]);
const [adminQuizAttempts, setAdminQuizAttempts] = useState([]);
const [adminAttemptDetail, setAdminAttemptDetail] = useState(null);
const [quizLoading, setQuizLoading] = useState(false);

// GET ALL QUIZZES (ADMIN)
const getAllQuizzesForAdmin = async () => {
  try {
    setQuizLoading(true);

    const res = await api.get("/quizzes/admin/", {
      headers: { Authorization: `Bearer ${token}` },
    });
console.log(res)
    if (!res.data.success) {
      return { success: false };
    }

    setAdminQuizzes(res.data.quizzes || []);

    return {
      success: true,
      quizzes: res.data.quizzes,
    };
  } catch (err) {
    console.log("err",err)
    return {
     
      success: false,
      message:
        err.response?.data?.message || "Failed to fetch quizzes",
    };
  } finally {
    setQuizLoading(false);
  }
};

// GET QUIZ BY ID (ADMIN)
const getQuizByIdAdmin = async (quizId) => {
  try {
    setQuizLoading(true);

    const res = await api.get(`/quizzes/${quizId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.data.success) {
      return { success: false };
    }

    return {
      success: true,
      quiz: res.data.quiz,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err.response?.data?.message || "Failed to load quiz",
    };
  } finally {
    setQuizLoading(false);
  }
};

// GET QUIZ ATTEMPTS (ADMIN)
const getQuizAttemptsAdmin = async (quizId) => {
  try {
    setQuizLoading(true);

    const res = await api.get(`/quizzes/${quizId}/attempts`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.data.success) {
      return { success: false };
    }

    setAdminQuizAttempts(res.data.attempts || []);

    return {
      success: true,
      attempts: res.data.attempts,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err.response?.data?.message || "Failed to load attempts",
    };
  } finally {
    setQuizLoading(false);
  }
}

// GET ATTEMPT DETAIL (ADMIN)
const getAttemptDetailAdmin = async (attemptId) => {
  try {
    setQuizLoading(true);

    const res = await api.get(`/quizzes/attempts/${attemptId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.data.success) {
      return { success: false };
    }

    setAdminAttemptDetail(res.data.attempt);

    return {
      success: true,
      attempt: res.data.attempt,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err.response?.data?.message ||
        "Failed to load attempt detail",
    };
  } finally {
    setQuizLoading(false);
  }
};


// ======================= CHANGE PASSWORD =======================
const changeMyPassword = async (old_password, new_password) => {
  try {
    const res = await api.put(
      "/user/change-password",
      { old_password, new_password },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.data.success) {
      return {
        success: false,
        message: res.data.message || "Failed to change password",
      };
    }

    return {
      success: true,
      message: "Password changed successfully",
    };
  } catch (err) {
    return {
      success: false,
      message:
        err.response?.data?.message || "Something went wrong",
    };
  }
};

// ================= ADMIN LEADERBOARD =================
// AppContext.jsx
const getLeaderboard = async ({ standardId, childId } = {}) => {
  try {
    let query = "";

    if (childId) {
      query = `?child_id=${childId}`;
    } 
    else if (standardId) {
      query = `?standard_id=${standardId}`;
    }

    const res = await api.get(`/leaderboard${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    return res.data;
  } catch (err) {
    console.error("Leaderboard error", err);
    return { success: false };
  }
};


const getAdminAttendance = async ({
  standardId,
  batchId,
  studentId,
} = {}) => {
  try {
    let query = "";

    if (studentId) {
      query = `?student_id=${studentId}`;
    } else if (batchId) {
      query = `?batch_id=${batchId}`;
    } else if (standardId) {
      query = `?standard_id=${standardId}`;
    }

    const res = await api.get(`/attendance/admin${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (err) {
    console.error("Admin attendance error", err);
    return { success: false, attendance: [] };
  }
};

const groupAttendanceByStudent = (attendance = []) => {
  return attendance.reduce((acc, item) => {
    const id = item.student_id._id;

    if (!acc[id]) {
      acc[id] = {
        student: item.student_id,
        records: [],
      };
    }

    acc[id].records.push(item);
    return acc;
  }, {});
};

const calculateAttendancePercentage = (records = []) => {
  const total = records.length;
  const present = records.filter(
    (r) => r.status === "present"
  ).length;

  return total > 0
    ? Math.round((present / total) * 100)
    : 0;
};

const createFeesStructure = async ({
  standardId,
  totalAmount,
  dueDate,
  note,
}) => {
  try {
    const res = await api.post(
      "/fees/structure",
      {
        standard_id: standardId,
        total_amount: totalAmount,
        due_date: dueDate,
        note,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (err) {
    console.error("Create fees structure error", err);
    return { success: false };
  }
};

const getAdminFeesStructure = async () => {
  try {
    const res = await api.get("/fees/admin/structure", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (err) {
    console.error(err);
    return { success: false };
  }
};

const getAdminFeesReport = async ({ standardId } = {}) => {
  try {
    let query = "";

    if (standardId) {
      query = `?standard_id=${standardId}`;
    }

    const res = await api.get(`/fees/admin/report${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (err) {
    console.error("Admin fees report error", err);
    return { success: false };
  }
};

const addOfflineFeePayment = async ({
  studentFeeId,
  amount,
  method,
}) => {
  try {
    const res = await api.post(
      "/fees/offline-payment",
      {
        student_fee_id: studentFeeId,
        amount,
        method, // cash | upi | manual
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (err) {
    console.error("Offline payment error", err);
    return { success: false };
  }
};

const updateFeeStatusManually = async ({
  studentFeeId,
  status,
}) => {
  try {
    const res = await api.patch(
      "/fees/update-status",
      {
        student_fee_id: studentFeeId,
        status, // paid | unpaid | partial
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (err) {
    console.error("Update fee status error", err);
    return { success: false };
  }
};

const getAdminFeesStructureById = async (id) => {
  try {
    const res = await api.get(`/fees/admin/structure/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error(err);
    return { success: false };
  }
};
const updateFeesStructure = async (id, data) => {
  try {
    const res = await api.put(
      `/fees/admin/structure/${id}`,
      data,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.data;
  } catch (err) {
    console.error(err);
    return { success: false };
  }
};

/* ================= FEES STRUCTURE → STUDENTS ================= */
const getFeesStructureStudents = async (feesStructureId) => {
  try {
    const res = await api.get(
      `/fees/admin/structure/${feesStructureId}/students`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data;
  } catch (err) {
    console.error("Get fees structure students error", err);
    return { success: false };
  }
};

/* ================= STUDENT FEE DETAILS ================= */
const getStudentFeeDetailsAdmin = async (studentFeeId) => {
  try {
    const res = await api.get(
      `/fees/admin/student/${studentFeeId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data;
  } catch (err) {
    console.error("Get student fee details error", err);
    return { success: false };
  }
};
  return (
    <AppContext.Provider
      value={{
        token,
        loading,
        isVerified,
        login,
        logout,

        // Streams
        createStream,
        getStreams,
        deleteStream,
        updateStream,

        // Standards
        createStandard,
        getStandards,
        updateStandard,
        deleteStandard,

        //Subjects
        createSubject,
        getSubjects,
        updateSubject,
        deleteSubject,

        //Batches
        createBatch,
        getAllBatches,
        updateBatch,
        disableBatch,
        getBatchById,
        getStudentsOfBatch,
        assignStudentsToBatch,
        removeStudentFromBatch,

        //Users
        createUser,
        getAllUsers,
        getUserById,
        updateUser,
        toggleUserStatus,

        // Timetable
        getTimetableByBatch,
        createTimetable,
        updateTimetable,
        deleteTimetable,

        //admin Profile
        admin,
        setAdmin,
        getAdminProfile,
        updateMyProfile,
        changeMyPassword,

        //Inquiry
        createInquiry,
        getAllInquiries,
        updateInquiryStatus,
        deleteInquiry,
        getInquiryById,
        getInboxPendingCount,
        pendingInboxCount,

        //Notes
        getAllNotesAdmin,
        deleteNoteAdmin,

        //Reports
        getAllReports,
        updateReport,
        deleteReport,

        //forgotPassword
        getAllForgotRequests,
        getForgotRequestById,
        resetUserPassword,

        // ===== ADMIN QUIZZES =====
    adminQuizzes,
    adminQuizAttempts,
    adminAttemptDetail,
    quizLoading,

    getAllQuizzesForAdmin,
    getQuizByIdAdmin,
    getQuizAttemptsAdmin,
    getAttemptDetailAdmin,

    /* leaderboard */
    getLeaderboard,

    /* Attendance */
    getAdminAttendance,
  calculateAttendancePercentage,
  groupAttendanceByStudent,

/* ===== FEES ===== */
createFeesStructure,
getAdminFeesReport,
addOfflineFeePayment,
updateFeeStatusManually,
getAdminFeesStructure,
getAdminFeesStructureById,
updateFeesStructure,
getFeesStructureStudents,
getStudentFeeDetailsAdmin,

      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppState;

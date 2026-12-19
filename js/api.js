
// dont forget to change this to  the Render backend URL after deploy
const API_BASE_URL = "https://gridwatch-gh-backend-u95h.onrender.com/api";

const GridWatchAPI = {
  // Helper to attach JWT token and JSON headers automatically
  async request(endpoint, options = {}) {
    const token = localStorage.getItem("gridwatch_token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Request failed.");
    }

    return data;
  },

  
  //ACCOUNTS AND AUTHENTICATION
  getCurrentUser: function () {
    return JSON.parse(localStorage.getItem("gridwatch_current_user"));
  },

  logoutUser: function () {
    localStorage.removeItem("gridwatch_current_user");
    localStorage.removeItem("gridwatch_token");
  },

  registerUser: async function (userData) {
    const data = await this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData)
    });

    localStorage.setItem("gridwatch_token", data.token);
    localStorage.setItem("gridwatch_current_user", JSON.stringify(data.user));
    return data.user;
  },

  loginUser: async function (email, password) {
    const data = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    localStorage.setItem("gridwatch_token", data.token);
    localStorage.setItem("gridwatch_current_user", JSON.stringify(data.user));
    return data.user;
  },

  updateUserProfile: async function (updates) {
    const updatedUser = await this.request("/users/me", {
      method: "PUT",
      body: JSON.stringify(updates)
    });

    localStorage.setItem("gridwatch_current_user", JSON.stringify(updatedUser));
    return updatedUser;
  },

  
  //OUTAGE AND POWER STATUS REPORTS 
  getReports: async function () {
    return await this.request("/reports");
  },

  createReport: async function (reportData) {
    return await this.request("/reports", {
      method: "POST",
      body: JSON.stringify(reportData)
    });
  },

  toggleUpvoteReport: async function (reportId) {
    return await this.request(`/reports/${reportId}/upvote`, {
      method: "POST"
    });
  },

  
  //SAFETY TIPS AND BOOKMARKS
  getTips: async function () {
    return await this.request("/tips");
  },

  getUserBookmarks: async function () {
    if (!this.getCurrentUser()) return [];
    return await this.request("/bookmarks");
  },

  toggleBookmark: async function (tipId) {
    return await this.request(`/bookmarks/${tipId}`, {
      method: "POST"
    });
  },

  
  //ADMIN MODERATION AND INSIGHTS
  verifyReport: async function (reportId) {
    return await this.request(`/reports/${reportId}/verify`, {
      method: "PATCH"
    });
  },

  deleteReport: async function (reportId) {
    return await this.request(`/reports/${reportId}`, {
      method: "DELETE"
    });
  },

  createTip: async function (tipData) {
    return await this.request("/tips", {
      method: "POST",
      body: JSON.stringify(tipData)
    });
  },

  getAdminMetrics: async function () {
    return await this.request("/admin/metrics");
  }
};
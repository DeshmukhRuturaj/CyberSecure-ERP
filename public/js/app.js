const apiBase = "/api";
let authToken = localStorage.getItem("authToken");
let currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
let sessionTimer = null;

const views = {
  login: document.getElementById("view-login"),
  student: document.getElementById("view-student"),
  faculty: document.getElementById("view-faculty"),
  admin: document.getElementById("view-admin"),
  security: document.getElementById("view-security"),
  monitor: document.getElementById("view-monitor"),
};

const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");
const userChip = document.getElementById("userChip");

const viewMeta = {
  login: { title: "Login", subtitle: "Access the system securely" },
  student: { title: "Student Dashboard", subtitle: "Your academic overview" },
  faculty: { title: "Faculty Console", subtitle: "Manage attendance and grades" },
  admin: { title: "Admin Console", subtitle: "Administrative controls" },
  security: { title: "Security Testing", subtitle: "Security demonstrations" },
  monitor: { title: "Security Monitor", subtitle: "SIEM-style threat monitoring dashboard" },
};

const setActiveView = (name) => {
  Object.values(views).forEach((v) => v.classList.remove("active"));
  views[name].classList.add("active");
  document.querySelectorAll(".nav-link").forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.view === name)
  );
  pageTitle.textContent = viewMeta[name].title;
  pageSubtitle.textContent = viewMeta[name].subtitle;
};

const setUserChip = () => {
  userChip.textContent = currentUser ? `${currentUser.name} (${currentUser.role})` : "Not logged in";
};

const decodeTokenExpiry = (token) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), "=");
    return JSON.parse(atob(padded)).exp;
  } catch { return null; }
};

const startSessionTimer = (token) => {
  if (sessionTimer) clearTimeout(sessionTimer);
  const exp = decodeTokenExpiry(token);
  if (!exp) return;
  const timeout = exp * 1000 - Date.now();
  if (timeout <= 0) { forceLogout("Session expired"); return; }
  sessionTimer = setTimeout(() => forceLogout("Session expired"), timeout);
};

const apiRequest = async (url, options = {}) => {
  const headers = options.headers || {};
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const response = await fetch(`${apiBase}${url}`, { ...options, headers });
  if (response.status === 401) forceLogout("Session expired");
  const data = await response.json();
  if (!response.ok) return { error: data.error || "Request failed", errors: data.errors };
  return data;
};

const forceLogout = (message) => {
  authToken = null; currentUser = null;
  localStorage.removeItem("authToken");
  localStorage.removeItem("currentUser");
  if (sessionTimer) clearTimeout(sessionTimer);
  setUserChip();
  setActiveView("login");
  if (message) document.getElementById("loginStatus").textContent = message;
};

// ---- AUTH ----
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.target).entries());
  const result = await apiRequest("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const loginStatus = document.getElementById("loginStatus");
  if (result.token) {
    authToken = result.token;
    currentUser = result.user;
    localStorage.setItem("authToken", authToken);
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    loginStatus.textContent = "Login successful";
    setUserChip();
    startSessionTimer(result.token);
    loadDashboards();
    setActiveView(currentUser.role);
  } else {
    loginStatus.textContent = result.error || "Login failed";
  }
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await apiRequest("/auth/logout", { method: "POST" });
  forceLogout("Logged out");
});

// ---- DASHBOARDS ----
const loadDashboards = async () => {
  if (!currentUser) return;
  if (currentUser.role === "student") {
    const data = await apiRequest("/student/dashboard");
    renderStudent(data);
  }
  if (currentUser.role === "faculty") {
    const s = await apiRequest("/faculty/students");
    renderStudents(s.students || []);
    const l = await apiRequest("/faculty/attendance/logs");
    renderAttendanceLogs(l.logs || []);
  }
  if (currentUser.role === "admin") {
    const [users, logs, depts] = await Promise.all([
      apiRequest("/admin/users"),
      apiRequest("/admin/logs"),
      apiRequest("/admin/departments"),
    ]);
    renderAdminUsers(users.users || []);
    renderAdminLogs(logs.logs || []);
    renderDepartments(depts.departments || []);
  }
};

const renderStudent = (data) => {
  document.getElementById("studentAttendance").innerHTML =
    (data.attendance || []).slice(0, 6).map((i) => `<li>${i.timestamp} via ${i.device_id}</li>`).join("") || "<li>No data</li>";
  document.getElementById("studentCourses").innerHTML =
    (data.courses || []).map((c) => `<li>${c.code} - ${c.title}</li>`).join("") || "<li>No courses</li>";
  const f = data.feeStatus;
  document.getElementById("studentFees").innerHTML = f
    ? `Total: ₹${f.total_fee}<br>Paid: ₹${f.paid_fee}<br>Scholarship: ₹${f.scholarship}<br>Status: <strong>${f.status}</strong>`
    : "No fee data";
  const p = data.profile;
  document.getElementById("studentProfile").innerHTML = p
    ? `Name: ${p.name}<br>Email: ${p.email}<br>Role: ${p.role}`
    : "No profile";
};

document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const result = await apiRequest("/student/profile", {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(e.target).entries())),
  });
  document.getElementById("profileStatus").textContent = result.message || result.error || "";
});

document.getElementById("attendanceForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.target).entries());
  payload.timestamp = new Date(payload.timestamp).toISOString();
  payload.studentId = Number(payload.studentId);
  const result = await apiRequest("/faculty/attendance", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  document.getElementById("attendanceStatus").textContent =
    result.errors ? result.errors.map((e) => e.msg).join(", ") : result.message || result.error || "";
});

document.getElementById("attendanceUpdateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.target).entries());
  payload.timestamp = new Date(payload.timestamp).toISOString();
  payload.studentId = Number(payload.studentId);
  payload.id = Number(payload.id);
  const result = await apiRequest("/faculty/attendance", {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  document.getElementById("attendanceUpdateStatus").textContent =
    result.errors ? result.errors.map((e) => e.msg).join(", ") : result.message || result.error || "";
});

const renderStudents = (students) => {
  document.getElementById("facultyStudents").innerHTML =
    students.map((u) => `<li>${u.name} (${u.email})</li>`).join("") || "<li>No students</li>";
};
const renderAttendanceLogs = (logs) => {
  document.getElementById("attendanceLogs").innerHTML =
    logs.slice(0, 6).map((l) => `<li>${l.student_id} — ${l.timestamp}</li>`).join("") || "<li>No logs</li>";
};

document.getElementById("uploadGrades").addEventListener("click", async () => {
  const result = await apiRequest("/faculty/grades", { method: "POST" });
  document.getElementById("gradesStatus").textContent = result.message || "";
});

const renderAdminUsers = (users) => {
  document.getElementById("adminUsers").innerHTML =
    users.map((u) => `<li>${u.name} — ${u.role}</li>`).join("") || "<li>No users</li>";
};
const renderAdminLogs = (logs) => {
  document.getElementById("adminLogs").innerHTML =
    logs.slice(0, 6).map((l) => `<li>${l.action} — ${l.status} — ${l.ip_address}</li>`).join("") || "<li>No logs</li>";
};
const renderDepartments = (depts) => {
  document.getElementById("adminDepartments").innerHTML =
    depts.map((d) => `<li>${d.name} (Head: ${d.head})</li>`).join("") || "<li>None</li>";
};

document.getElementById("departmentForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const result = await apiRequest("/admin/departments", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(e.target).entries())),
  });
  document.getElementById("departmentStatus").textContent = result.message || result.error || "";
});

document.getElementById("userCreateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const result = await apiRequest("/admin/users", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(e.target).entries())),
  });
  document.getElementById("userCreateStatus").textContent = result.message || result.error || "";
});

// ---- SECURITY TESTING ----
const loadSecurityTesting = async () => {
  const data = await apiRequest("/security/testing");
  const rows = (entries) =>
    entries.map(([label, value]) =>
      `<div class="security-row"><strong>${label}</strong><code>${value}</code></div>`
    ).join("");

  document.getElementById("sqlInjection").innerHTML = rows([
    ["Input", data.sqlInjection.input],
    ["Vulnerable Query", data.sqlInjection.vulnerableQuery],
    ["Secure Query", data.sqlInjection.secureQuery],
    ["Explanation", data.sqlInjection.explanation],
  ]);
  document.getElementById("xssDemo").innerHTML = rows([
    ["Input", data.xssExample.input],
    ["Vulnerable Render", data.xssExample.vulnerableRender],
    ["Sanitized", data.xssExample.sanitized],
    ["Escaped", data.xssExample.escaped],
    ["Explanation", data.xssExample.explanation],
  ]);
  document.getElementById("authFailure").innerHTML = rows([
    ["Scenario", data.authFailure.scenario],
    ["Result", data.authFailure.result],
  ]);
  document.getElementById("httpVsHttps").innerHTML = rows([
    ["HTTP", data.httpVsHttps.http],
    ["HTTPS", data.httpVsHttps.https],
  ]);
};

// ---- SECURITY MONITOR ----
const alertIcons = { critical: "🔴", high: "🟠", medium: "🟡", low: "🟢" };

const loadMonitor = async () => {
  if (!authToken || !currentUser || currentUser.role !== "admin") {
    document.getElementById("alertPanel").innerHTML =
      `<p style="color:var(--muted)">⚠️ Login as admin to view security monitoring data.</p>`;
    return;
  }

  const data = await apiRequest("/security/logs");
  if (data.error) {
    document.getElementById("alertPanel").innerHTML =
      `<p style="color:var(--red)">${data.error}</p>`;
    return;
  }

  // Stats
  const s = data.stats || {};
  document.getElementById("statSuccess").textContent = s.successful_logins || 0;
  document.getElementById("statFailed").textContent = s.failed_logins || 0;
  document.getElementById("statSql").textContent = s.sql_attempts || 0;
  document.getElementById("statBlocked").textContent = s.blocked_accounts || 0;
  document.getElementById("statRate").textContent = s.rate_limit_hits || 0;

  // Alerts
  const alerts = data.alerts || [];
  document.getElementById("alertPanel").innerHTML = alerts.length
    ? alerts.map((a) => `
        <div class="alert-item ${a.severity}">
          <span class="alert-icon">${alertIcons[a.severity] || "⚪"}</span>
          <div class="alert-body">
            <div class="alert-title">
              <span class="badge badge-${a.severity}">${a.severity}</span>
              ${a.alert_type.replace(/_/g, " ")}
            </div>
            <div class="alert-meta">${a.message}</div>
            <div class="alert-meta">IP: ${a.ip_address || "—"} &nbsp;|&nbsp; ${new Date(a.created_at).toLocaleString()}</div>
          </div>
        </div>`).join("")
    : `<p style="color:var(--muted)">No alerts yet.</p>`;

  // Active blocks
  const blocks = data.activeBlocks || [];
  document.getElementById("activeBlocks").innerHTML = blocks.length
    ? blocks.map((b) => `
        <div class="alert-item high">
          <span class="alert-icon">🔒</span>
          <div class="alert-body">
            <div class="alert-title">${b.email}</div>
            <div class="alert-meta">Attempts: ${b.attempts} &nbsp;|&nbsp; Blocked until: ${new Date(b.blockedUntil).toLocaleTimeString()}</div>
          </div>
        </div>`).join("")
    : `<p style="color:var(--muted)">No accounts currently blocked.</p>`;

  // Audit logs table
  const logs = data.logs || [];
  document.getElementById("auditLogs").innerHTML = logs.length ? `
    <table class="audit-table">
      <thead><tr>
        <th>ID</th><th>User</th><th>Action</th><th>IP</th>
        <th>Status</th><th>Details</th><th>Time</th>
      </tr></thead>
      <tbody>
        ${logs.map((l) => `
          <tr>
            <td>${l.id}</td>
            <td>${l.email || "—"}</td>
            <td>${l.action}</td>
            <td>${l.ip_address}</td>
            <td class="status-${l.status}">${l.status}</td>
            <td>${l.details || "—"}</td>
            <td>${new Date(l.created_at).toLocaleString()}</td>
          </tr>`).join("")}
      </tbody>
    </table>` : `<p style="color:var(--muted)">No logs.</p>`;
};

// Nmap scan
document.getElementById("runScan").addEventListener("click", async () => {
  const btn = document.getElementById("runScan");
  const panel = document.getElementById("scanResults");
  btn.textContent = "⏳ Scanning...";
  btn.disabled = true;
  panel.innerHTML = `<p style="color:var(--muted)">Scanning localhost... this may take a few seconds.</p>`;

  const data = await apiRequest("/security/nmap-scan");
  btn.textContent = "▶ Run Security Scan";
  btn.disabled = false;

  if (data.error) { panel.innerHTML = `<p style="color:var(--red)">${data.error}</p>`; return; }

  const results = data.results || [];
  const sourceNote = data.source === "demo"
    ? `<p style="color:var(--yellow);margin-bottom:12px">⚠️ Demo mode: Nmap not installed. Showing simulated results.</p>` : "";

  panel.innerHTML = sourceNote + results.map((host) => `
    <div class="scan-host">
      <strong>${host.hostname} (${host.ip})</strong>
      <table class="port-table">
        <thead><tr><th>Port</th><th>Protocol</th><th>Service</th><th>State</th><th>Version</th></tr></thead>
        <tbody>
          ${(host.ports || []).map((p) => `
            <tr>
              <td>${p.port}</td><td>${p.protocol}</td>
              <td>${p.service}</td>
              <td class="port-open">${p.state}</td>
              <td>${p.version || "—"}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`).join("") || "<p>No results.</p>";
});

// Security headers
document.getElementById("loadHeaders").addEventListener("click", async () => {
  const data = await apiRequest("/security/headers");
  if (data.error) { document.getElementById("headersPanel").innerHTML = `<p style="color:var(--red)">${data.error}</p>`; return; }
  document.getElementById("headersPanel").innerHTML = Object.entries(data.headers)
    .map(([k, v]) => `
      <div class="header-row">
        <span class="header-name">${k}</span>
        <span class="header-val">${v}</span>
      </div>`).join("") +
    `<p style="color:var(--muted);font-size:0.8rem;margin-top:8px">${data.explanation}</p>`;
});

// Refresh button
document.getElementById("refreshMonitor").addEventListener("click", loadMonitor);

// ---- NAV ----
document.querySelectorAll(".nav-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    const view = btn.dataset.view;
    setActiveView(view);
    if (view === "security") loadSecurityTesting();
    if (view === "monitor") loadMonitor();
  });
});

document.getElementById("themeButton").addEventListener("click", () =>
  document.body.classList.toggle("light")
);

// Init
setActiveView("login");
setUserChip();
if (authToken && currentUser) {
  startSessionTimer(authToken);
  loadDashboards();
  setActiveView(currentUser.role);
}

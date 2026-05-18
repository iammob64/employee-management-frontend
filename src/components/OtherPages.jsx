import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const ADMIN_ROLES = ["Super Admin", "Admin", "HR Manager", "Department Head"];
const isAdminRole = (role) => ADMIN_ROLES.includes(role);

const todayISO = () => new Date().toISOString().slice(0, 10); // "2026-05-18"

// localStorage helpers for attendance
const getAttendanceRecords = () =>
  JSON.parse(localStorage.getItem("ems_attendance") || "[]");

const saveAttendanceRecords = (records) =>
  localStorage.setItem("ems_attendance", JSON.stringify(records));

// localStorage helpers for promotions
const getPromotionRecords = () => {
  const saved = localStorage.getItem("ems_promotions");
  if (saved) return JSON.parse(saved);
  // Default seed data
  const defaults = [
    {
      id: 1,
      name: "Rudra Singh",
      from: "Software Engineer",
      to: "Senior Software Engineer",
      dept: "Engineering",
      date: "2026-01-15",
      salary_inc: "₹15,000",
      status: "Approved",
      projects:
        "ERP System Upgrade (65% complete), Cloud Migration Planning, Microservices architecture redesign",
    },
    {
      id: 2,
      name: "AyushMani Tripathi",
      from: "Junior Developer",
      to: "Java Developer",
      dept: "Engineering",
      date: "2026-03-01",
      salary_inc: "₹10,000",
      status: "Approved",
      projects:
        "Employee Onboarding App (80% complete), HR Portal API integration, REST API documentation",
    },
    {
      id: 3,
      name: "Aditya Prakash",
      from: "DevOps Associate",
      to: "DevOps Engineer",
      dept: "Engineering",
      date: "2026-04-10",
      salary_inc: "₹12,000",
      status: "Approved",
      projects:
        "Cloud Migration (10% complete), CI/CD pipeline setup, Docker containerization of 6 services",
    },
    {
      id: 4,
      name: "Punit Mohan",
      from: "Finance Associate",
      to: "Financial Analyst",
      dept: "Finance",
      date: "2026-05-01",
      salary_inc: "₹8,000",
      status: "Pending",
      projects:
        "Payroll Automation (40% complete), Monthly financial reporting, Budget forecasting model",
    },
    {
      id: 5,
      name: "Ananya Singh",
      from: "HR Executive",
      to: "HR Manager",
      dept: "HR",
      date: "2025-11-20",
      salary_inc: "₹20,000",
      status: "Approved",
      projects:
        "HR Portal Redesign (completed), Employee onboarding process revamp, Policy documentation update",
    },
  ];
  localStorage.setItem("ems_promotions", JSON.stringify(defaults));
  return defaults;
};

const savePromotionRecords = (records) =>
  localStorage.setItem("ems_promotions", JSON.stringify(records));

// ─── ATTENDANCE PAGE ──────────────────────────────────────────────────────────

/**
 * ATTENDANCE PAGE — Role-based behaviour:
 *
 *  EMPLOYEE: Can mark themselves Present or Absent for today (once per day).
 *            Sees only their own attendance history and stats.
 *
 *  ADMIN:    Sees attendance of ALL employees with summary stats.
 *            Cannot mark attendance (that is the employee's job).
 */
export function AttendancePage() {
  const { user } = useAuth();
  const admin = isAdminRole(user?.role);

  return admin ? (
    <AdminAttendanceView />
  ) : (
    <EmployeeAttendanceView user={user} />
  );
}

// ── Employee View ──────────────────────────────────────────────────────────────
function EmployeeAttendanceView({ user }) {
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [marking, setMarking] = useState(false);

  const reload = () => {
    const all = getAttendanceRecords();
    const mine = all.filter((r) => r.email === user?.email);
    setRecords(mine.sort((a, b) => b.date.localeCompare(a.date)));
    setTodayRecord(mine.find((r) => r.date === todayISO()) || null);
  };

  useEffect(() => {
    reload();
  }, [user]);

  const markAttendance = (status) => {
    setMarking(true);
    const all = getAttendanceRecords();
    // Remove any existing record for today for this user
    const filtered = all.filter(
      (r) => !(r.email === user?.email && r.date === todayISO()),
    );
    filtered.push({
      id: Date.now(),
      email: user?.email,
      name: user?.name,
      date: todayISO(),
      status,
    });
    saveAttendanceRecords(filtered);
    reload();
    setMarking(false);
  };

  const present = records.filter((r) => r.status === "PRESENT").length;
  const absent = records.filter((r) => r.status === "ABSENT").length;
  const total = records.length;
  const pct = total ? Math.round((present / total) * 100) : 0;

  return (
    <div>
      {/* My Stats */}
      <div style={g.statsRow}>
        {[
          { label: "Total Days Marked", value: total, color: "#6366f1" },
          { label: "Present", value: present, color: "#22c55e" },
          { label: "Absent", value: absent, color: "#ef4444" },
          { label: "Attendance %", value: `${pct}%`, color: "#f59e0b" },
        ].map((st, i) => (
          <div
            key={i}
            style={{ ...g.statCard, border: `1px solid ${st.color}33` }}
          >
            <div
              style={{ fontSize: "22px", fontWeight: "700", color: st.color }}
            >
              {st.value}
            </div>
            <div
              style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}
            >
              {st.label}
            </div>
          </div>
        ))}
      </div>

      {/* Mark Today's Attendance */}
      <div style={{ ...g.card, marginBottom: "16px" }}>
        <h3 style={g.cardTitle}>📅 Mark Today's Attendance — {todayISO()}</h3>

        {todayRecord ? (
          <div style={markBox(todayRecord.status)}>
            <span style={{ fontSize: "24px" }}>
              {todayRecord.status === "PRESENT" ? "✅" : "❌"}
            </span>
            <div>
              <div
                style={{
                  fontWeight: "600",
                  color: "#f1f5f9",
                  marginBottom: "2px",
                }}
              >
                You are marked {todayRecord.status} today
              </div>
              <div style={{ fontSize: "13px", color: "#64748b" }}>
                You can change your status below
              </div>
            </div>
          </div>
        ) : (
          <p style={{ color: "#64748b", fontSize: "14px", margin: "0 0 16px" }}>
            You have not marked your attendance for today yet.
          </p>
        )}

        {!todayRecord && (
          <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
            <button
              disabled={marking}
              onClick={() => markAttendance("PRESENT")}
              style={{
                ...g.markBtn,
                background: "#15803d",
              }}
            >
              ✅ Mark Present
            </button>

            <button
              disabled={marking}
              onClick={() => markAttendance("ABSENT")}
              style={{
                ...g.markBtn,
                background: "#991b1b",
              }}
            >
              ❌ Mark Absent
            </button>
          </div>
        )}
      </div>

      {/* My Attendance History */}
      <div style={g.card}>
        <h3 style={g.cardTitle}>My Attendance History</h3>
        {records.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: "14px" }}>
            No attendance records yet. Mark your first day above!
          </p>
        ) : (
          <table style={g.table}>
            <thead>
              <tr>
                {["Date", "Day", "Status"].map((h) => (
                  <th key={h} style={g.th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => {
                const d = new Date(r.date + "T00:00:00");
                const day = d.toLocaleDateString("en-IN", { weekday: "long" });
                return (
                  <tr key={i} style={g.tr}>
                    <td style={g.td}>{r.date}</td>
                    <td style={{ ...g.td, color: "#94a3b8" }}>{day}</td>
                    <td style={g.td}>
                      <span
                        style={{
                          background:
                            r.status === "PRESENT" ? "#052e16" : "#450a0a",
                          color: r.status === "PRESENT" ? "#22c55e" : "#ef4444",
                          padding: "3px 12px",
                          borderRadius: "10px",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        {r.status === "PRESENT" ? "✅ Present" : "❌ Absent"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Admin View ─────────────────────────────────────────────────────────────────
function AdminAttendanceView() {
  const [records, setRecords] = useState([]);
  const [selDate, setSelDate] = useState(todayISO());

  useEffect(() => {
    setRecords(getAttendanceRecords());
  }, []);

  // Aggregate per employee
  const byEmployee = {};
  records.forEach((r) => {
    if (!byEmployee[r.email]) {
      byEmployee[r.email] = {
        name: r.name,
        email: r.email,
        present: 0,
        absent: 0,
        total: 0,
      };
    }
    byEmployee[r.email].total++;
    if (r.status === "PRESENT") byEmployee[r.email].present++;
    else byEmployee[r.email].absent++;
  });
  const employeeList = Object.values(byEmployee);

  // Today's records
  const todayRecs = records.filter((r) => r.date === selDate);
  const totalPresent = records.filter((r) => r.status === "PRESENT").length;
  const totalAbsent = records.filter((r) => r.status === "ABSENT").length;

  return (
    <div>
      {/* Stats */}
      <div style={g.statsRow}>
        {[
          {
            label: "Employees Tracked",
            value: employeeList.length,
            color: "#6366f1",
          },
          {
            label: "Total Present Days",
            value: totalPresent,
            color: "#22c55e",
          },
          { label: "Total Absent Days", value: totalAbsent, color: "#ef4444" },
          { label: "Today Marked", value: todayRecs.length, color: "#f59e0b" },
        ].map((st, i) => (
          <div
            key={i}
            style={{ ...g.statCard, border: `1px solid ${st.color}33` }}
          >
            <div
              style={{ fontSize: "22px", fontWeight: "700", color: st.color }}
            >
              {st.value}
            </div>
            <div
              style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}
            >
              {st.label}
            </div>
          </div>
        ))}
      </div>

      {/* All Employees Summary */}
      <div style={{ ...g.card, marginBottom: "16px" }}>
        <h3 style={g.cardTitle}>Overall Attendance Summary (All Time)</h3>
        {employeeList.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: "14px" }}>
            No attendance records yet. Employees need to mark their attendance.
          </p>
        ) : (
          <table style={g.table}>
            <thead>
              <tr>
                {[
                  "Employee",
                  "Email",
                  "Present",
                  "Absent",
                  "Total Days",
                  "Attendance %",
                ].map((h) => (
                  <th key={h} style={g.th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employeeList.map((emp, i) => {
                const pct = emp.total
                  ? Math.round((emp.present / emp.total) * 100)
                  : 0;
                return (
                  <tr key={i} style={g.tr}>
                    <td style={g.td}>
                      <span style={g.name}>{emp.name}</span>
                    </td>
                    <td style={{ ...g.td, color: "#64748b", fontSize: "12px" }}>
                      {emp.email}
                    </td>
                    <td style={g.td}>
                      <span style={{ color: "#22c55e", fontWeight: "500" }}>
                        {emp.present}
                      </span>
                    </td>
                    <td style={g.td}>
                      <span style={{ color: "#ef4444", fontWeight: "500" }}>
                        {emp.absent}
                      </span>
                    </td>
                    <td style={g.td}>{emp.total}</td>
                    <td style={g.td}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <div
                          style={{
                            flex: 1,
                            height: "6px",
                            background: "#334155",
                            borderRadius: "3px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${pct}%`,
                              height: "100%",
                              background: "#22c55e",
                              borderRadius: "3px",
                            }}
                          />
                        </div>
                        <span
                          style={{
                            color: "#f1f5f9",
                            fontSize: "13px",
                            minWidth: "36px",
                          }}
                        >
                          {pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Day-level view */}
      <div style={g.card}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "14px",
          }}
        >
          <h3 style={g.cardTitle}>Attendance by Date</h3>
          <input
            type="date"
            value={selDate}
            onChange={(e) => setSelDate(e.target.value)}
            style={g.select}
          />
        </div>
        {todayRecs.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: "14px" }}>
            No employees have marked attendance for {selDate}.
          </p>
        ) : (
          <table style={g.table}>
            <thead>
              <tr>
                {["Employee", "Email", "Status"].map((h) => (
                  <th key={h} style={g.th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {todayRecs.map((r, i) => (
                <tr key={i} style={g.tr}>
                  <td style={g.td}>
                    <span style={g.name}>{r.name}</span>
                  </td>
                  <td style={{ ...g.td, color: "#64748b", fontSize: "12px" }}>
                    {r.email}
                  </td>
                  <td style={g.td}>
                    <span
                      style={{
                        background:
                          r.status === "PRESENT" ? "#052e16" : "#450a0a",
                        color: r.status === "PRESENT" ? "#22c55e" : "#ef4444",
                        padding: "3px 12px",
                        borderRadius: "10px",
                        fontSize: "12px",
                        fontWeight: "600",
                      }}
                    >
                      {r.status === "PRESENT" ? "✅ Present" : "❌ Absent"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// Helper for today's mark box
function markBox(status) {
  const isPresent = status === "PRESENT";
  return {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    background: isPresent ? "#052e16" : "#450a0a",
    border: `1px solid ${isPresent ? "#166534" : "#7f1d1d"}`,
    borderRadius: "10px",
    padding: "14px 16px",
  };
}

// ─── PROJECTS PAGE ─────────────────────────────────────────────────────────────
const PROJECTS_DEFAULT = [
  {
    id: 1,
    name: "ERP System Upgrade",
    dept: "Engineering",
    lead: "Rudra Singh",
    team: 4,
    status: "In Progress",
    progress: 65,
    deadline: "2026-08-01",
    priority: "High",
  },
  {
    id: 2,
    name: "HR Portal Redesign",
    dept: "HR",
    lead: "AyushMani Tripathi",
    team: 3,
    status: "Completed",
    progress: 100,
    deadline: "2026-04-30",
    priority: "Medium",
  },
  {
    id: 3,
    name: "Payroll Automation",
    dept: "Finance",
    lead: "Punit Mohan",
    team: 2,
    status: "In Progress",
    progress: 40,
    deadline: "2026-07-15",
    priority: "High",
  },
  {
    id: 4,
    name: "Cloud Migration",
    dept: "Engineering",
    lead: "Aditya Prakash",
    team: 5,
    status: "Planning",
    progress: 10,
    deadline: "2026-12-01",
    priority: "Low",
  },
  {
    id: 5,
    name: "Employee Onboarding App",
    dept: "HR",
    lead: "Ananya Singh",
    team: 3,
    status: "In Progress",
    progress: 80,
    deadline: "2026-06-30",
    priority: "Medium",
  },
  {
    id: 6,
    name: "AI Recruitment Assistant",
    dept: "HR",
    lead: "Sneha Kapoor",
    team: 4,
    status: "In Progress",
    progress: 55,
    deadline: "2026-10-12",
    priority: "High",
  },
];

const statusColP = {
  "In Progress": "#6366f1",
  Completed: "#22c55e",
  Planning: "#f59e0b",
};
const priorityCol = { High: "#ef4444", Medium: "#f59e0b", Low: "#22c55e" };

export function ProjectsPage() {
  const [projects] = useState(PROJECTS_DEFAULT);
  const [filter, setFilter] = useState("All");

  const filtered =
    filter === "All" ? projects : projects.filter((p) => p.status === filter);

  return (
    <div>
      <div style={g.statsRow}>
        {[
          { label: "Total Projects", value: projects.length, color: "#6366f1" },
          {
            label: "In Progress",
            value: projects.filter((p) => p.status === "In Progress").length,
            color: "#f59e0b",
          },
          {
            label: "Completed",
            value: projects.filter((p) => p.status === "Completed").length,
            color: "#22c55e",
          },
          {
            label: "Planning",
            value: projects.filter((p) => p.status === "Planning").length,
            color: "#94a3b8",
          },
        ].map((st, i) => (
          <div
            key={i}
            style={{ ...g.statCard, border: `1px solid ${st.color}33` }}
          >
            <div
              style={{ fontSize: "22px", fontWeight: "700", color: st.color }}
            >
              {st.value}
            </div>
            <div
              style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}
            >
              {st.label}
            </div>
          </div>
        ))}
      </div>

      <div style={g.toolbar}>
        <div style={g.filterBtns}>
          {["All", "In Progress", "Completed", "Planning"].map((f) => (
            <button
              key={f}
              style={{
                ...g.filterBtn,
                ...(filter === f ? g.filterBtnActive : {}),
              }}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div style={g.projectsGrid}>
        {filtered.map((p) => (
          <div key={p.id} style={g.projectCard}>
            <div style={g.projectTop}>
              <span
                style={{
                  ...g.projectStatus,
                  background: `${statusColP[p.status]}22`,
                  color: statusColP[p.status],
                }}
              >
                {p.status}
              </span>
              <span
                style={{ ...g.priorityBadge, color: priorityCol[p.priority] }}
              >
                {p.priority}
              </span>
            </div>
            <h3 style={g.projectName}>{p.name}</h3>
            <div style={g.projectMeta}>
              <span style={g.badge}>{p.dept}</span>
              <span style={{ color: "#64748b", fontSize: "12px" }}>
                Lead: {p.lead}
              </span>
            </div>
            <div style={{ marginTop: "12px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "4px",
                }}
              >
                <span style={{ color: "#94a3b8", fontSize: "12px" }}>
                  Progress
                </span>
                <span
                  style={{
                    color: "#f1f5f9",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  {p.progress}%
                </span>
              </div>
              <div
                style={{
                  height: "6px",
                  background: "#334155",
                  borderRadius: "3px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${p.progress}%`,
                    height: "100%",
                    background: statusColP[p.status],
                    borderRadius: "3px",
                  }}
                />
              </div>
            </div>
            <div style={g.projectFooter}>
              <span style={{ color: "#64748b", fontSize: "12px" }}>
                👥 {p.team} members
              </span>
              <span style={{ color: "#64748b", fontSize: "12px" }}>
                📅 {p.deadline}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PROMOTIONS PAGE ──────────────────────────────────────────────────────────

/**
 * PROMOTIONS PAGE
 *
 * - All users can view the promotions table (which includes Projects column).
 * - Only admins see the "Add Promotion" button.
 * - The add-promotion form includes a "Projects Done" textarea that the admin
 *   must fill in to document what work the employee did to earn the promotion.
 */
export function PromotionsPage() {
  const { user } = useAuth();
  const admin = isAdminRole(user?.role);

  const [promos, setPromos] = useState(getPromotionRecords());
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    from: "",
    to: "",
    dept: "",
    date: "",
    salary_inc: "",
    projects: "",
  });

  const add = (e) => {
    e.preventDefault();
    if (!form.projects.trim()) {
      alert(
        "Please describe the projects done by the employee before adding the promotion.",
      );
      return;
    }
    const updated = [...promos, { ...form, id: Date.now(), status: "Pending" }];
    setPromos(updated);
    savePromotionRecords(updated);
    setShowForm(false);
    setForm({
      name: "",
      from: "",
      to: "",
      dept: "",
      date: "",
      salary_inc: "",
      projects: "",
    });
  };

  return (
    <div>
      <div style={g.statsRow}>
        {[
          { label: "Total Promotions", value: promos.length, color: "#6366f1" },
          {
            label: "This Year",
            value: promos.filter((p) => p.date?.startsWith("2026")).length,
            color: "#22c55e",
          },
          {
            label: "Pending Review",
            value: promos.filter((p) => p.status === "Pending").length,
            color: "#f59e0b",
          },
          {
            label: "Approved",
            value: promos.filter((p) => p.status === "Approved").length,
            color: "#a5b4fc",
          },
        ].map((st, i) => (
          <div
            key={i}
            style={{ ...g.statCard, border: `1px solid ${st.color}33` }}
          >
            <div
              style={{ fontSize: "22px", fontWeight: "700", color: st.color }}
            >
              {st.value}
            </div>
            <div
              style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}
            >
              {st.label}
            </div>
          </div>
        ))}
      </div>

      {/* Only admins can add promotions */}
      {admin && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "14px",
          }}
        >
          <button style={g.addBtn} onClick={() => setShowForm(true)}>
            + Add Promotion
          </button>
        </div>
      )}

      <div style={g.card}>
        <table style={g.table}>
          <thead>
            <tr>
              {[
                "Employee",
                "Department",
                "Previous Role",
                "New Role",
                "Date",
                "Salary Increase",
                "Status",
                "Projects",
              ].map((h) => (
                <th key={h} style={g.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {promos.map((p) => (
              <React.Fragment key={p.id}>
                <tr style={g.tr}>
                  <td style={g.td}>
                    <span style={g.name}>{p.name}</span>
                  </td>
                  <td style={g.td}>
                    <span style={g.badge}>{p.dept}</span>
                  </td>
                  <td style={{ ...g.td, color: "#94a3b8" }}>{p.from}</td>
                  <td style={{ ...g.td, color: "#a5b4fc", fontWeight: "500" }}>
                    🏆 {p.to}
                  </td>
                  <td style={g.td}>{p.date}</td>
                  <td style={{ ...g.td, color: "#4ade80", fontWeight: "500" }}>
                    {p.salary_inc}
                  </td>
                  <td style={g.td}>
                    <span
                      style={{
                        background:
                          p.status === "Approved" ? "#052e16" : "#1c1400",
                        color: p.status === "Approved" ? "#22c55e" : "#f59e0b",
                        padding: "3px 10px",
                        borderRadius: "10px",
                        fontSize: "12px",
                        fontWeight: "500",
                      }}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td style={g.td}>
                    {p.projects ? (
                      <button
                        style={g.viewProjectsBtn}
                        onClick={() =>
                          setExpandedId(expandedId === p.id ? null : p.id)
                        }
                      >
                        {expandedId === p.id ? "▲ Hide" : "▼ View"}
                      </button>
                    ) : (
                      <span style={{ color: "#475569", fontSize: "12px" }}>
                        —
                      </span>
                    )}
                  </td>
                </tr>

                {/* Expandable projects row */}
                {expandedId === p.id && p.projects && (
                  <tr style={{ borderBottom: "1px solid #0f172a" }}>
                    <td
                      colSpan={8}
                      style={{ padding: "12px 16px", background: "#0f172a" }}
                    >
                      <div style={projectsBox}>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#6366f1",
                            fontWeight: "600",
                            marginBottom: "6px",
                          }}
                        >
                          🗂️ Projects by {p.name}
                        </div>
                        <div
                          style={{
                            fontSize: "13px",
                            color: "#cbd5e1",
                            lineHeight: "1.6",
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {p.projects}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Promotion Modal — admin only */}
      {showForm && (
        <div style={ms.overlay}>
          <div style={ms.modal}>
            <div style={ms.header}>
              <h3 style={ms.title}>🏆 Add Promotion Record</h3>
              <button onClick={() => setShowForm(false)} style={ms.closeBtn}>
                ✕
              </button>
            </div>
            <form onSubmit={add} style={ms.body}>
              {[
                ["name", "Employee Name", "text"],
                ["dept", "Department", "text"],
                ["from", "Previous Role", "text"],
                ["to", "New Role", "text"],
                ["date", "Effective Date", "date"],
                ["salary_inc", "Salary Increase (e.g. ₹10,000)", "text"],
              ].map(([name, label, type]) => (
                <div key={name} style={ms.field}>
                  <label style={ms.label}>{label}</label>
                  <input
                    required
                    type={type}
                    style={ms.input}
                    value={form[name]}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, [name]: e.target.value }))
                    }
                  />
                </div>
              ))}

              {/* Projects — required text area */}
              <div style={ms.field}>
                <label style={{ ...ms.label, color: "#a5b4fc" }}>
                  🗂️ Projects Done (required — describe the work that earned
                  this promotion)
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="e.g. Led the ERP System Upgrade project (65% complete), architected the new microservices backend, mentored 2 junior developers..."
                  style={{ ...ms.input, resize: "vertical", lineHeight: "1.5" }}
                  value={form.projects}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, projects: e.target.value }))
                  }
                />
                <span
                  style={{
                    fontSize: "11px",
                    color: "#475569",
                    marginTop: "4px",
                    display: "block",
                  }}
                >
                  This will be displayed in the promotion record for review.
                </span>
              </div>

              <div style={ms.footer}>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={ms.cancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" style={ms.saveBtn}>
                  Save Promotion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const projectsBox = {
  background: "#1e293b",
  border: "1px solid #334155",
  borderRadius: "8px",
  padding: "12px 14px",
};

// ─── DEPARTMENTS PAGE ──────────────────────────────────────────────────────────
const DEPARTMENTS = [

  {
    name:'Engineering',
    head:'Rudra Singh',
    members:[
      'Rudra Singh',
      'AyushMani Tripathi',
      'Aditya Prakash',
      'Rahul Verma',
      'Karan Mehta'
    ],
    icon:'💻',
    color:'#6366f1'
  },

  {
    name:'HR',
    head:'Ananya Singh',
    members:[
      'Ananya Singh',
      'Sneha Kapoor',
      'Ritika Jain'
    ],
    icon:'🤝',
    color:'#ec4899'
  },

  {
    name:'Finance',
    head:'Punit Mohan',
    members:[
      'Punit Mohan',
      'Aman Gupta',
      'Shivam Tiwari'
    ],
    icon:'💰',
    color:'#22c55e'
  },

  {
    name:'Marketing',
    head:'Vikas Arora',
    members:[
      'Vikas Arora',
      'Nikita Roy'
    ],
    icon:'📣',
    color:'#f59e0b'
  },

  {
    name:'Operations',
    head:'Rohan Singh',
    members:[
      'Rohan Singh'
    ],
    icon:'⚙️',
    color:'#06b6d4'
  },

  {
    name:'Sales',
    head:'Tanya Gupta',
    members:[
      'Tanya Gupta'
    ],
    icon:'📈',
    color:'#8b5cf6'
  }

];
export function DepartmentsPage() {
  const [expanded, setExpanded] = useState(null);

  return (
    <div>
      <div style={g.statsRow}>
        {[
          {
            label: "Total Departments",
            value: DEPARTMENTS.length,
            color: "#6366f1",
          },
          {
            label: "Total Employees",
            value: DEPARTMENTS.reduce((a, d) => a + d.members.length, 0),
            color: "#22c55e",
          },
          {
            label: "Dept Heads",
            value: DEPARTMENTS.filter((d) => d.head !== "—").length,
            color: "#f59e0b",
          },
          {
            label: "Vacant Heads",
            value: DEPARTMENTS.filter((d) => d.head === "—").length,
            color: "#ef4444",
          },
        ].map((st, i) => (
          <div
            key={i}
            style={{ ...g.statCard, border: `1px solid ${st.color}33` }}
          >
            <div
              style={{ fontSize: "22px", fontWeight: "700", color: st.color }}
            >
              {st.value}
            </div>
            <div
              style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}
            >
              {st.label}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))",
          gap: "16px",
        }}
      >
        {DEPARTMENTS.map((dept) => (
          <div
            key={dept.name}
            style={{ ...g.card, border: `1px solid ${dept.color}33` }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "28px",
                  background: `${dept.color}22`,
                  padding: "10px",
                  borderRadius: "10px",
                }}
              >
                {dept.icon}
              </div>
              <div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#f1f5f9",
                  }}
                >
                  {dept.name}
                </div>
                <div style={{ fontSize: "13px", color: "#64748b" }}>
                  {dept.members.length} employee
                  {dept.members.length !== 1 ? "s" : ""}
                </div>
              </div>
            </div>
            <div style={{ marginBottom: "12px" }}>
              <span style={{ fontSize: "12px", color: "#64748b" }}>
                Department Head:{" "}
              </span>
              <span
                style={{
                  fontSize: "13px",
                  color: dept.head === "—" ? "#ef4444" : "#a5b4fc",
                  fontWeight: "500",
                }}
              >
                {dept.head}
              </span>
            </div>
            <button
              style={{
                ...g.filterBtn,
                width: "100%",
                justifyContent: "center",
                borderColor: `${dept.color}44`,
              }}
              onClick={() =>
                setExpanded(expanded === dept.name ? null : dept.name)
              }
            >
              {expanded === dept.name ? "▲ Hide Members" : "▼ View Members"}
            </button>
            {expanded === dept.name && (
              <div
                style={{
                  marginTop: "12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                {dept.members.length === 0 ? (
                  <span style={{ color: "#64748b", fontSize: "13px" }}>
                    No employees assigned yet.
                  </span>
                ) : (
                  dept.members.map((m, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "8px",
                        background: "#0f172a",
                        borderRadius: "8px",
                      }}
                    >
                      <div
                        style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "50%",
                          background: dept.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                          fontWeight: "700",
                          color: "#fff",
                        }}
                      >
                        {m[0]}
                      </div>
                      <span style={{ fontSize: "13px", color: "#cbd5e1" }}>
                        {m}
                      </span>
                      {i === 0 && (
                        <span
                          style={{
                            marginLeft: "auto",
                            fontSize: "11px",
                            background: `${dept.color}22`,
                            color: dept.color,
                            padding: "2px 7px",
                            borderRadius: "8px",
                          }}
                        >
                          Head
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SHARED STYLES ─────────────────────────────────────────────────────────────
const g = {
  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: "12px",
    marginBottom: "20px",
  },
  statCard: {
    background: "#1e293b",
    borderRadius: "12px",
    padding: "16px",
    textAlign: "center",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
    flexWrap: "wrap",
    gap: "10px",
  },
  filterBtns: { display: "flex", gap: "6px" },
  filterBtn: {
    padding: "7px 14px",
    background: "#1e293b",
    border: "1px solid #334155",
    color: "#94a3b8",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "13px",
    display: "flex",
    alignItems: "center",
  },
  filterBtnActive: {
    background: "#1e1b4b",
    color: "#a5b4fc",
    borderColor: "#4338ca",
  },
  addBtn: {
    padding: "8px 16px",
    background: "#6366f1",
    border: "none",
    color: "#fff",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
  card: {
    background: "#1e293b",
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid #334155",
    overflowX: "auto",
    marginBottom: "0",
  },
  cardTitle: {
    margin: "0 0 14px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#f1f5f9",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "13px" },
  th: {
    textAlign: "left",
    padding: "8px 10px",
    color: "#64748b",
    fontWeight: "500",
    fontSize: "11px",
    borderBottom: "1px solid #334155",
    textTransform: "uppercase",
  },
  tr: { borderBottom: "1px solid #0f172a" },
  td: { padding: "10px", color: "#cbd5e1", verticalAlign: "middle" },
  name: { fontWeight: "500", color: "#f1f5f9" },
  badge: {
    background: "#1e1b4b",
    color: "#a5b4fc",
    padding: "2px 8px",
    borderRadius: "10px",
    fontSize: "12px",
  },
  select: {
    padding: "7px 10px",
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "7px",
    color: "#f1f5f9",
    fontSize: "13px",
    cursor: "pointer",
  },
  projectsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
    gap: "16px",
  },
  projectCard: {
    background: "#1e293b",
    borderRadius: "14px",
    padding: "20px",
    border: "1px solid #334155",
  },
  projectTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  projectStatus: {
    padding: "3px 10px",
    borderRadius: "10px",
    fontSize: "12px",
    fontWeight: "500",
  },
  priorityBadge: { fontSize: "12px", fontWeight: "600" },
  projectName: {
    margin: "0 0 8px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#f1f5f9",
  },
  projectMeta: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  projectFooter: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "12px",
  },
  markBtn: {
    padding: "10px 24px",
    border: "2px solid transparent",
    color: "#fff",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.15s",
  },
  viewProjectsBtn: {
    padding: "4px 10px",
    background: "#1e1b4b",
    border: "1px solid #4338ca",
    color: "#a5b4fc",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
  },
};

const ms = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modal: {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "16px",
    width: "90%",
    maxWidth: "500px",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: "1px solid #334155",
  },
  title: { margin: 0, color: "#f1f5f9", fontSize: "16px", fontWeight: "600" },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#64748b",
    fontSize: "18px",
    cursor: "pointer",
  },
  body: { padding: "24px" },
  field: { marginBottom: "14px" },
  label: {
    display: "block",
    color: "#94a3b8",
    fontSize: "12px",
    marginBottom: "5px",
    fontWeight: "500",
  },
  input: {
    width: "100%",
    padding: "9px 12px",
    background: "#0f172a",
    border: "1px solid #334155",
    borderRadius: "7px",
    color: "#f1f5f9",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "8px",
  },
  cancelBtn: {
    padding: "9px 18px",
    background: "none",
    border: "1px solid #334155",
    color: "#94a3b8",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
  },
  saveBtn: {
    padding: "9px 20px",
    background: "#6366f1",
    border: "none",
    color: "#fff",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
};

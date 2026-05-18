import React from 'react';

/**
 * EMPLOYEE LIST COMPONENT
 *
 * Displays a table of all employees with Edit and Delete buttons.
 *
 * Props:
 *  @param {Array}    employees   - array of employee objects from the backend
 *  @param {function} onEdit      - called when user clicks Edit
 *  @param {function} onDelete    - called when user clicks Delete
 *  @param {boolean}  loading     - shows a loading spinner while fetching
 */
function EmployeeList({ employees, onEdit, onDelete, loading }) {

  // Show loading spinner while API call is in progress
  if (loading) {
    return (
      <div style={styles.center}>
        <div style={styles.spinner}></div>
        <p style={{ color: '#6b7280', marginTop: '12px' }}>Loading employees...</p>
      </div>
    );
  }

  // Show empty state when no employees exist
  if (employees.length === 0) {
    return (
      <div style={styles.center}>
        <div style={styles.emptyIcon}>👥</div>
        <h3 style={styles.emptyTitle}>No employees found</h3>
        <p style={{ color: '#9ca3af' }}>Click "Add Employee" to get started.</p>
      </div>
    );
  }

  // Helper: format salary as Indian Rupees
  const formatSalary = (salary) => {
    if (!salary) return '—';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(salary);
  };

  // Helper: department badge color
  const deptColor = (dept) => {
    const map = {
      'Engineering': { bg: '#dbeafe', text: '#1d4ed8' },
      'HR': { bg: '#fce7f3', text: '#9d174d' },
      'Finance': { bg: '#d1fae5', text: '#065f46' },
      'Marketing': { bg: '#fef3c7', text: '#92400e' },
      'Operations': { bg: '#ede9fe', text: '#5b21b6' },
      'Sales': { bg: '#fee2e2', text: '#991b1b' },
    };
    return map[dept] || { bg: '#f3f4f6', text: '#374151' };
  };

  // =====================================================
  // RENDER: the employee table
  // =====================================================
  return (
    <div style={styles.tableWrapper}>
      {/* Summary */}
      <p style={styles.summary}>
        Showing <strong>{employees.length}</strong> employee{employees.length !== 1 ? 's' : ''}
      </p>

      {/* Table */}
      <table style={styles.table}>
        <thead>
          <tr style={styles.headerRow}>
            <th style={styles.th}>#</th>
            <th style={styles.th}>Name</th>
            <th style={styles.th}>Email</th>
            <th style={styles.th}>Department</th>
            <th style={styles.th}>Job Title</th>
            <th style={styles.th}>Salary</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee, index) => {
            const colors = deptColor(employee.department);
            return (
              <tr
                key={employee.id}
                style={styles.row}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff'}
              >
                {/* Row number */}
                <td style={styles.td}>
                  <span style={styles.rowNum}>{index + 1}</span>
                </td>

                {/* Name with avatar */}
                <td style={styles.td}>
                  <div style={styles.nameCell}>
                    <div style={styles.avatar}>
                      {employee.firstName[0]}{employee.lastName[0]}
                    </div>
                    <div>
                      <div style={styles.fullName}>
                        {employee.firstName} {employee.lastName}
                      </div>
                      <div style={styles.empId}>ID: {employee.id}</div>
                    </div>
                  </div>
                </td>

                {/* Email */}
                <td style={styles.td}>
                  <a href={`mailto:${employee.email}`} style={styles.email}>
                    {employee.email}
                  </a>
                </td>

                {/* Department badge */}
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: colors.bg,
                    color: colors.text,
                  }}>
                    {employee.department}
                  </span>
                </td>

                {/* Job Title */}
                <td style={styles.td}>
                  <span style={styles.jobTitle}>{employee.jobTitle}</span>
                </td>

                {/* Salary */}
                <td style={styles.td}>
                  <span style={styles.salary}>{formatSalary(employee.salary)}</span>
                </td>

                {/* Action buttons */}
                <td style={styles.td}>
                  <div style={styles.actions}>
                    <button
                      onClick={() => onEdit(employee)}
                      style={styles.editBtn}
                      title="Edit employee"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(
                          `Delete ${employee.firstName} ${employee.lastName}?`
                        )) {
                          onDelete(employee.id);
                        }
                      }}
                      style={styles.deleteBtn}
                      title="Delete employee"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  tableWrapper: { overflowX: 'auto' },
  summary: { color: '#6b7280', fontSize: '14px', marginBottom: '12px' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  headerRow: { backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' },
  th: {
    padding: '12px 16px', textAlign: 'left', fontWeight: '600',
    color: '#374151', fontSize: '13px', textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  row: { borderBottom: '1px solid #f3f4f6', backgroundColor: '#fff', transition: 'background 0.15s' },
  td: { padding: '14px 16px', verticalAlign: 'middle' },
  rowNum: { color: '#9ca3af', fontSize: '13px' },
  nameCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '36px', height: '36px', borderRadius: '50%',
    backgroundColor: '#2563eb', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: '600', flexShrink: 0,
  },
  fullName: { fontWeight: '500', color: '#111827' },
  empId: { color: '#9ca3af', fontSize: '12px' },
  email: { color: '#2563eb', textDecoration: 'none', fontSize: '13px' },
  badge: {
    padding: '3px 10px', borderRadius: '20px',
    fontSize: '12px', fontWeight: '500',
  },
  jobTitle: { color: '#374151' },
  salary: { color: '#059669', fontWeight: '500' },
  actions: { display: 'flex', gap: '8px' },
  editBtn: {
    padding: '6px 12px', border: '1px solid #d1d5db', borderRadius: '6px',
    background: '#fff', cursor: 'pointer', fontSize: '13px', color: '#374151',
  },
  deleteBtn: {
    padding: '6px 12px', border: '1px solid #fca5a5', borderRadius: '6px',
    background: '#fff', cursor: 'pointer', fontSize: '13px', color: '#dc2626',
  },
  center: { textAlign: 'center', padding: '60px 20px' },
  spinner: {
    width: '40px', height: '40px', border: '4px solid #e5e7eb',
    borderTop: '4px solid #2563eb', borderRadius: '50%',
    margin: '0 auto', animation: 'spin 1s linear infinite',
  },
  emptyIcon: { fontSize: '48px' },
  emptyTitle: { color: '#374151', marginTop: '12px' },
};

export default EmployeeList;

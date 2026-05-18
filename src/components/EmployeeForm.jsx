import React, { useState, useEffect } from 'react';

/**
 * EMPLOYEE FORM COMPONENT
 *
 * This component handles both:
 *  - Adding a NEW employee (when editingEmployee is null)
 *  - Editing an EXISTING employee (when editingEmployee has data)
 *
 * Props (data passed from parent component):
 *  @param {function} onSave        - called when form is submitted
 *  @param {function} onCancel      - called when user cancels
 *  @param {object}   editingEmployee - the employee being edited (or null)
 *
 * React concepts used here:
 *  useState  → manages the form field values
 *  useEffect → runs when editingEmployee changes (fills form for editing)
 */
function EmployeeForm({ onSave, onCancel, editingEmployee }) {

  // =====================================================
  // STATE: form field values
  // useState(initialValue) returns [currentValue, setterFunction]
  // =====================================================
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    jobTitle: '',
    salary: '',
  });

  // State for showing validation errors
  const [errors, setErrors] = useState({});

  // =====================================================
  // EFFECT: when editingEmployee changes, fill the form
  // useEffect runs after render, whenever the dependency [editingEmployee] changes
  // =====================================================
  useEffect(() => {
    if (editingEmployee) {
      // Pre-fill form with the employee's current data
      setFormData({
        firstName: editingEmployee.firstName || '',
        lastName: editingEmployee.lastName || '',
        email: editingEmployee.email || '',
        department: editingEmployee.department || '',
        jobTitle: editingEmployee.jobTitle || '',
        salary: editingEmployee.salary || '',
      });
    } else {
      // Reset form for a new employee
      setFormData({ firstName: '', lastName: '', email: '', department: '', jobTitle: '', salary: '' });
    }
    setErrors({});
  }, [editingEmployee]);

  // =====================================================
  // HANDLER: when user types in any input field
  // e.target.name  → the 'name' attribute of the input
  // e.target.value → what the user typed
  // =====================================================
  const handleChange = (e) => {
    const { name, value } = e.target;
    // Update only the changed field, keep the rest
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear the error for this field as user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // =====================================================
  // VALIDATION: check required fields before submitting
  // =====================================================
  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.department.trim()) newErrors.department = 'Department is required';
    if (!formData.jobTitle.trim()) newErrors.jobTitle = 'Job title is required';
    return newErrors;
  };

  // =====================================================
  // SUBMIT: validate then call parent's onSave
  // =====================================================
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent browser page reload
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    // Pass form data to parent (App.js handles the API call)
    onSave(formData);
  };

  const isEditing = !!editingEmployee;

  // =====================================================
  // RENDER: the form UI
  // =====================================================
  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Form Header */}
        <div style={styles.header}>
          <h2 style={styles.title}>
            {isEditing ? '✏️ Edit Employee' : '➕ Add New Employee'}
          </h2>
          <button onClick={onCancel} style={styles.closeBtn}>✕</button>
        </div>

        {/* The Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Row 1: First Name + Last Name */}
          <div style={styles.row}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>First Name *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                style={{ ...styles.input, ...(errors.firstName ? styles.inputError : {}) }}
                placeholder="e.g. Arjun"
              />
              {errors.firstName && <span style={styles.error}>{errors.firstName}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                style={{ ...styles.input, ...(errors.lastName ? styles.inputError : {}) }}
                placeholder="e.g. Sharma"
              />
              {errors.lastName && <span style={styles.error}>{errors.lastName}</span>}
            </div>
          </div>

          {/* Row 2: Email */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={{ ...styles.input, ...(errors.email ? styles.inputError : {}) }}
              placeholder="e.g. arjun@cognizant.com"
            />
            {errors.email && <span style={styles.error}>{errors.email}</span>}
          </div>

          {/* Row 3: Department + Job Title */}
          <div style={styles.row}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Department *</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                style={{ ...styles.input, ...(errors.department ? styles.inputError : {}) }}
              >
                <option value="">Select Department</option>
                <option value="Engineering">Engineering</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Operations">Operations</option>
                <option value="Sales">Sales</option>
              </select>
              {errors.department && <span style={styles.error}>{errors.department}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Job Title *</label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                style={{ ...styles.input, ...(errors.jobTitle ? styles.inputError : {}) }}
                placeholder="e.g. Software Engineer"
              />
              {errors.jobTitle && <span style={styles.error}>{errors.jobTitle}</span>}
            </div>
          </div>

          {/* Row 4: Salary */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Salary (₹ per year)</label>
            <input
              type="number"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              style={styles.input}
              placeholder="e.g. 800000"
              min="0"
            />
          </div>

          {/* Action Buttons */}
          <div style={styles.buttonRow}>
            <button type="button" onClick={onCancel} style={styles.cancelBtn}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn}>
              {isEditing ? '💾 Update Employee' : '✅ Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// =====================================================
// STYLES (inline CSS — production apps use CSS files)
// =====================================================
const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    width: '90%', maxWidth: '600px',
    maxHeight: '90vh', overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #e5e7eb',
  },
  title: { margin: 0, fontSize: '20px', color: '#111827' },
  closeBtn: {
    background: 'none', border: 'none', fontSize: '20px',
    cursor: 'pointer', color: '#6b7280',
  },
  form: { padding: '24px' },
  row: { display: 'flex', gap: '16px' },
  fieldGroup: { flex: 1, marginBottom: '16px', display: 'flex', flexDirection: 'column' },
  label: { fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' },
  input: {
    padding: '10px 14px', border: '1.5px solid #d1d5db', borderRadius: '8px',
    fontSize: '15px', outline: 'none', transition: 'border-color 0.2s',
    fontFamily: 'inherit',
  },
  inputError: { borderColor: '#ef4444' },
  error: { color: '#ef4444', fontSize: '12px', marginTop: '4px' },
  buttonRow: {
    display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px',
  },
  cancelBtn: {
    padding: '10px 20px', border: '1.5px solid #d1d5db', borderRadius: '8px',
    background: '#fff', cursor: 'pointer', fontSize: '15px', color: '#374151',
  },
  submitBtn: {
    padding: '10px 24px', border: 'none', borderRadius: '8px',
    backgroundColor: '#2563eb', color: '#fff', cursor: 'pointer',
    fontSize: '15px', fontWeight: '500',
  },
};

export default EmployeeForm;

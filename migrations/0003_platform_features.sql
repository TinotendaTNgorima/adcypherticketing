
-- ============================================
-- ADCYPHERTICKETING: PLATFORM DATABASE FEATURES
-- ============================================

-- User accounts and roles
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'Employee',
  department TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Ticket assignments and internal updates
CREATE TABLE IF NOT EXISTS ticket_updates (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL,
  user_id TEXT,
  update_type TEXT NOT NULL DEFAULT 'Note',
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS ticket_assignments (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL,
  assigned_to TEXT,
  assigned_by TEXT,
  assigned_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id),
  FOREIGN KEY (assigned_by) REFERENCES users(id)
);

-- IT asset inventory
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  asset_tag TEXT NOT NULL UNIQUE,
  asset_name TEXT NOT NULL,
  asset_type TEXT NOT NULL,
  manufacturer TEXT,
  model TEXT,
  serial_number TEXT,
  assigned_user_id TEXT,
  status TEXT NOT NULL DEFAULT 'Available',
  location TEXT,
  purchase_date TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_user_id) REFERENCES users(id)
);

-- Devices and network equipment
CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY,
  device_name TEXT NOT NULL,
  device_type TEXT NOT NULL,
  ip_address TEXT,
  operating_system TEXT,
  assigned_user_id TEXT,
  status TEXT NOT NULL DEFAULT 'Active',
  last_seen TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_user_id) REFERENCES users(id)
);

-- Employee onboarding and offboarding requests
CREATE TABLE IF NOT EXISTS employee_requests (
  id TEXT PRIMARY KEY,
  employee_name TEXT NOT NULL,
  employee_email TEXT NOT NULL,
  request_type TEXT NOT NULL,
  department TEXT,
  requested_by TEXT,
  status TEXT NOT NULL DEFAULT 'Pending',
  approved_by TEXT,
  approval_note TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- IT operations requests
CREATE TABLE IF NOT EXISTS operations_requests (
  id TEXT PRIMARY KEY,
  requester_id TEXT,
  operation_type TEXT NOT NULL,
  description TEXT NOT NULL,
  target_resource TEXT,
  status TEXT NOT NULL DEFAULT 'Pending Approval',
  approved_by TEXT,
  approved_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (requester_id) REFERENCES users(id)
);

-- Cybersecurity incidents
CREATE TABLE IF NOT EXISTS security_incidents (
  id TEXT PRIMARY KEY,
  ticket_id TEXT,
  incident_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'Medium',
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  assigned_to TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id)
);

-- Activity and audit logging
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_email
ON users(email);

CREATE INDEX IF NOT EXISTS idx_ticket_updates_ticket
ON ticket_updates(ticket_id);

CREATE INDEX IF NOT EXISTS idx_ticket_assignments_ticket
ON ticket_assignments(ticket_id);

CREATE INDEX IF NOT EXISTS idx_assets_status
ON assets(status);

CREATE INDEX IF NOT EXISTS idx_devices_user
ON devices(assigned_user_id);

CREATE INDEX IF NOT EXISTS idx_employee_requests_status
ON employee_requests(status);

CREATE INDEX IF NOT EXISTS idx_operations_status
ON operations_requests(status);

CREATE INDEX IF NOT EXISTS idx_security_status
ON security_incidents(status);

CREATE INDEX IF NOT EXISTS idx_audit_created
ON audit_logs(created_at DESC);

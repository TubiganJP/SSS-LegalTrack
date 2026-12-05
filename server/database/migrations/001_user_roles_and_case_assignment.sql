
BEGIN;

-- Add authentication and account-management fields.
ALTER TABLE users
    ADD COLUMN role VARCHAR(50) NOT NULL,
    ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- Restrict the available application roles.
ALTER TABLE users
    ADD CONSTRAINT users_role_check
    CHECK (
        role IN ('Administrator', 'AO', 'Clerk', 'EDMD', 'Lawyer')
    );

-- Allow cases to be assigned to a specific employee.
-- assigned_office remains in place for office-level visibility.
ALTER TABLE cases
    ADD COLUMN assigned_user_id BIGINT;

ALTER TABLE cases
    ADD CONSTRAINT cases_assigned_user_id_fkey
    FOREIGN KEY (assigned_user_id)
    REFERENCES users(id)
    ON DELETE SET NULL;

CREATE INDEX idx_cases_assigned_user_id
    ON cases(assigned_user_id);

COMMIT;

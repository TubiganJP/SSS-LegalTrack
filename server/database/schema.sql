
-- ==========================================
-- SSS LegalTrack Database Schema
-- Database: sss_legaltrack
-- ==========================================

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE,
    password_hash TEXT NOT NULL,
    office VARCHAR(50) NOT NULL
        CHECK (office IN ('AO', 'Clerk', 'EDMD', 'Lawyer', 'Admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. CASES
CREATE TABLE IF NOT EXISTS cases (
    case_id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    assigned_office VARCHAR(50) NOT NULL
        CHECK (assigned_office IN ('AO', 'Clerk', 'EDMD', 'Lawyer')),
    status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CHECK (status IN (
            'Under Review',
            'Pending',
            'Completed',
            'For Correction'
        )),
    date_filed DATE NOT NULL DEFAULT CURRENT_DATE,
    description TEXT,
    employer_name VARCHAR(255),
    nature_of_violation TEXT,
    remarks TEXT,
    routing_stage VARCHAR(50)
        CHECK (routing_stage IN (
            'Initial Review',
            'DL Preparation',
            'DL Service'
        )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. DOCUMENTS
CREATE TABLE IF NOT EXISTS documents (
    document_id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL
        CHECK (category IN (
            'Memorandum',
            'Legal Opinion',
            'Circular',
            'Case Document',
            'Other'
        )),
    reference_number VARCHAR(100) NOT NULL,
    date_uploaded TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uploaded_by VARCHAR(150) NOT NULL,
    description TEXT,
    keywords TEXT[] DEFAULT '{}',
    related_case_id VARCHAR(50)
        REFERENCES cases(case_id) ON DELETE SET NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50),
    file_size VARCHAR(50),
    storage_path TEXT,
    extracted_text TEXT,
    review_status VARCHAR(50) DEFAULT 'Submitted'
        CHECK (review_status IN (
            'Submitted',
            'For Review',
            'For Correction',
            'Verified'
        )),
    review_remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. CASE REQUIREMENTS
CREATE TABLE IF NOT EXISTS case_requirements (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    case_id VARCHAR(50) NOT NULL
        REFERENCES cases(case_id) ON DELETE CASCADE,
    requirement_name VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Missing'
        CHECK (status IN ('Received', 'Missing')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (case_id, requirement_name)
);

-- 5. CASE HISTORY
CREATE TABLE IF NOT EXISTS case_history (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    case_id VARCHAR(50) NOT NULL
        REFERENCES cases(case_id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL
        CHECK (status IN (
            'Under Review',
            'Pending',
            'Completed',
            'For Correction'
        )),
    office VARCHAR(50) NOT NULL
        CHECK (office IN ('AO', 'Clerk', 'EDMD', 'Lawyer')),
    remarks TEXT,
    action_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_cases_status
    ON cases(status);

CREATE INDEX IF NOT EXISTS idx_cases_assigned_office
    ON cases(assigned_office);

CREATE INDEX IF NOT EXISTS idx_documents_related_case
    ON documents(related_case_id);

CREATE INDEX IF NOT EXISTS idx_documents_category
    ON documents(category);

CREATE INDEX IF NOT EXISTS idx_documents_review_status
    ON documents(review_status);

CREATE INDEX IF NOT EXISTS idx_case_requirements_case
    ON case_requirements(case_id);

CREATE INDEX IF NOT EXISTS idx_case_history_case
    ON case_history(case_id);

CREATE INDEX IF NOT EXISTS idx_case_history_date
    ON case_history(action_date);

-- ==========================================
-- END OF SCHEMA
-- ==========================================

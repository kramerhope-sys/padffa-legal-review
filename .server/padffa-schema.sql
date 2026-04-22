-- PADFFA Legal Review Table Schema
-- This table tracks legal reviews of PADFFA compliance flagged accounts

CREATE TABLE IF NOT EXISTS legal_padffa_reviews (
    id VARCHAR(255) PRIMARY KEY,
    account_id VARCHAR(255) NOT NULL,
    review_status VARCHAR(50) NOT NULL, -- 'confirmed' or 'overridden'
    reviewed_by VARCHAR(255) NOT NULL,
    reviewed_at TIMESTAMP NOT NULL,
    notes TEXT,
    override_flag VARCHAR(50), -- 'Red', 'Yellow', 'Black', 'Green' (only when overridden)
    override_reason TEXT, -- Reason for override (only when overridden)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PADFFA Override Table
-- This table stores override decisions that change the compliance flag
-- NEVER update the original PRD_SALES.DATA_ACTIVATION.PADFAA_SCREENING_RESULTS table

CREATE TABLE IF NOT EXISTS legal_padffa_overrides (
    id VARCHAR(255) PRIMARY KEY,
    account_id VARCHAR(255) NOT NULL,
    original_flag VARCHAR(50) NOT NULL, -- Original flag from screening results
    override_flag VARCHAR(50) NOT NULL, -- New flag value after override
    override_reason TEXT NOT NULL, -- Required reason for override
    reviewed_by VARCHAR(255) NOT NULL,
    reviewed_at TIMESTAMP NOT NULL,
    notes TEXT,
    salesforce_sync_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'failed'
    salesforce_sync_at TIMESTAMP,
    salesforce_sync_error TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_padffa_reviews_account_id ON legal_padffa_reviews(account_id);
CREATE INDEX IF NOT EXISTS idx_padffa_reviews_status ON legal_padffa_reviews(review_status);
CREATE INDEX IF NOT EXISTS idx_padffa_reviews_reviewed_at ON legal_padffa_reviews(reviewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_padffa_overrides_account_id ON legal_padffa_overrides(account_id);
CREATE INDEX IF NOT EXISTS idx_padffa_overrides_sync_status ON legal_padffa_overrides(salesforce_sync_status);
CREATE INDEX IF NOT EXISTS idx_padffa_overrides_reviewed_at ON legal_padffa_overrides(reviewed_at DESC);

-- Comments
COMMENT ON TABLE legal_padffa_reviews IS 'Tracks legal reviews of PADFFA compliance flagged accounts';
COMMENT ON COLUMN legal_padffa_reviews.review_status IS 'Status of review: confirmed (accepted flag) or overridden (changed flag)';
COMMENT ON COLUMN legal_padffa_reviews.override_flag IS 'New flag value when status is overridden';
COMMENT ON COLUMN legal_padffa_reviews.override_reason IS 'Reason provided when overriding the original flag';

COMMENT ON TABLE legal_padffa_overrides IS 'Stores override decisions that change compliance flags - NEVER update original screening results';
COMMENT ON COLUMN legal_padffa_overrides.original_flag IS 'Original flag from PRD_SALES.DATA_ACTIVATION.PADFAA_SCREENING_RESULTS';
COMMENT ON COLUMN legal_padffa_overrides.override_flag IS 'New flag value set by legal review';
COMMENT ON COLUMN legal_padffa_overrides.override_reason IS 'Required business reason for the override';
COMMENT ON COLUMN legal_padffa_overrides.salesforce_sync_status IS 'Status of Salesforce PADFAA_Compliance_Risk__c field update';
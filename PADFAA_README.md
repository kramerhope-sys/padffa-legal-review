# PADFFA Compliance Review Microapp

A microapp for legal review of Salesforce accounts flagged with PADFFA compliance risks.

## Overview

This microapp allows legal teams to review net new Salesforce accounts that have been flagged with PADFFA compliance risks (Red, Yellow, or Black flags) in the last 7 days. Legal reviewers can:

- View accounts flagged for compliance review
- Review detailed account context from Snowflake screening results
- Confirm the existing compliance flag
- Override the flag with a new classification
- Track all review actions with audit history

## Features

- **Net New Filtering**: Only shows accounts that haven't been reviewed yet
- **Account Context**: Displays full screening results from Snowflake
- **Review Actions**: Confirm or override compliance flags
- **Audit Trail**: Complete history of all legal review actions
- **Data Sync**: Changes sync to both Salesforce and Snowflake

## Data Sources

- **Screening Results**: `PRD_SALES.DATA_ACTIVATION.PADFAA_SCREENING_RESULTS` (READ-ONLY)
- **Review History**: `legal_padffa_reviews` table
- **Override Decisions**: `legal_padffa_overrides` table (NEW)
- **Salesforce Sync**: Updates `PADFAA_Compliance_Risk__c` field on Account records

## Setup

### Database Setup

Run the table creation script to set up the review tracking table:

```sql
-- Execute the contents of .server/padffa-schema.sql
```

### Backend Configuration

The microapp uses predefined Snowflake queries configured in `.server/snowflake.yaml`:

- `get_padffa_flagged_accounts`: Retrieves flagged accounts from the last 7 days
- `get_padffa_reviews`: Gets review history
- `insert_padffa_review`: Saves new reviews

## Usage

1. Navigate to the "PADFFA Compliance" tab
2. View the list of net new accounts requiring review
3. Click on an account card to open the review dialog
4. Review the account details and screening context
5. Choose to Confirm (accept current flag) or Override (change flag)
6. Add notes and submit the review
7. Changes are automatically synced to Salesforce and Snowflake

## Review Process

### Confirm Action
- Accepts the current compliance flag from screening results
- Updates review status to "confirmed"
- Saves to `legal_padffa_reviews` table only
- No changes made to Salesforce (flag remains as-is)

### Override Action
- Allows changing the flag to a new value (Green, Yellow, Red, Black)
- Requires providing an override reason (mandatory)
- Saves override decision to `legal_padffa_overrides` table
- **Automatically syncs** to Salesforce `PADFAA_Compliance_Risk__c` field
- **NEVER updates** the original `PADFAA_SCREENING_RESULTS` table
- Tracks sync status and errors for audit purposes

## Data Flow

1. **Load**: Query Snowflake for flagged accounts from last 7 days
2. **Filter**: Exclude accounts already reviewed (tracked in `legal_padffa_reviews`) or overridden (tracked in `legal_padffa_overrides`)
3. **Review**: Legal team reviews account details from screening results
4. **Action**: 
   - **Confirm**: Save to `legal_padffa_reviews` table only
   - **Override**: Save to `legal_padffa_overrides` table AND sync to Salesforce `PADFAA_Compliance_Risk__c` field
5. **Audit**: Complete audit trail in separate override table
6. **Sync Status**: Track Salesforce update success/failure in override records

## Development

### Building
```bash
npm run build
```

### Development Server
```bash
npm run dev
```

### File Structure
```
src/
├── PadffaCompliance.tsx      # Main microapp component
├── Main.tsx                  # App routing (updated)
└── ...

.server/
├── snowflake.yaml            # Snowflake query definitions
├── padffa-schema.sql         # Database schema
└── ...
```

## API Integration

The microapp integrates with:
- **Snowflake**: For screening results and review/override storage
- **Salesforce**: For account data synchronization via `salesforce-updateSalesforceRecord` tool
- **ZoomInfo APIs**: For additional account enrichment (future)

## Security & Compliance

- All review actions are logged with user identification
- Audit trail maintains complete history of changes
- Data access follows microapp sandboxing rules
- Changes require explicit legal approval
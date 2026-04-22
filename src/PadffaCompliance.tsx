import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  CircularProgress,
  Stack,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Flag as FlagIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useMicroAppContext } from '@zoominfo-chat/micro-app-core';

interface PadffaAccount {
  ACCOUNT_ID: string;
  ACCOUNT_NAME: string;
  PADFAA_FLAG: 'Red' | 'Yellow' | 'Black';
  FLAG_EFFECTIVE_DATE: string;
  // Add other fields from the screening results table
  [key: string]: any;
}

interface ReviewRecord {
  id: string;
  account_id: string;
  review_status: 'confirmed' | 'overridden';
  reviewed_by: string;
  reviewed_at: string;
  notes: string;
  override_flag?: 'Red' | 'Yellow' | 'Black' | 'Green';
  override_reason?: string;
}

interface OverrideRecord {
  id: string;
  account_id: string;
  original_flag: string;
  override_flag: string;
  override_reason: string;
  reviewed_by: string;
  reviewed_at: string;
  notes: string;
  salesforce_sync_status: string;
  salesforce_sync_at?: string;
  salesforce_sync_error?: string;
}

const PadffaCompliance: React.FC = () => {
  const { apiClient } = useMicroAppContext();

  // State for accounts, reviews, and overrides
  const [accounts, setAccounts] = useState<PadffaAccount[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [overrides, setOverrides] = useState<OverrideRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [executionContext, setExecutionContext] = useState<any>(null);

  // Dialog states
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<PadffaAccount | null>(null);
  const [reviewAction, setReviewAction] = useState<'confirm' | 'override' | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [overrideFlag, setOverrideFlag] = useState<'Red' | 'Yellow' | 'Black' | 'Green'>('Green');
  const [overrideReason, setOverrideReason] = useState('');

  // Snackbar for feedback
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });

  // Load flagged accounts from Snowflake
  const loadFlaggedAccounts = async () => {
    // In development mode without sessionId, show mock data
    const urlParams = new URLSearchParams(window.location.search);
    const isDevMode = urlParams.get('isDevMode') === 'true';

    if (isDevMode && !executionContext?.sessionId) {
      // Mock data for development
      setAccounts([
        {
          ACCOUNT_ID: '001ABC123',
          ACCOUNT_NAME: 'Mock Company Red',
          PADFAA_FLAG: 'Red',
          FLAG_EFFECTIVE_DATE: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days ago
        },
        {
          ACCOUNT_ID: '001DEF456',
          ACCOUNT_NAME: 'Mock Company Yellow',
          PADFAA_FLAG: 'Yellow',
          FLAG_EFFECTIVE_DATE: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days ago
        },
        {
          ACCOUNT_ID: '001GHI789',
          ACCOUNT_NAME: 'Mock Company Black',
          PADFAA_FLAG: 'Black',
          FLAG_EFFECTIVE_DATE: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 day ago
        }
      ]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Use predefined query name - assumes backend has this query configured
      const result = await apiClient.snowflakeExecuteQuery('get_padffa_flagged_accounts');

      if (result.success && result.data) {
        // Map the data (assuming column names are uppercase)
        const mappedAccounts = (result.data.rows || []).map((row: any) => ({
          ACCOUNT_ID: row.ACCOUNT_ID || row.account_id,
          ACCOUNT_NAME: row.ACCOUNT_NAME || row.account_name,
          PADFAA_FLAG: row.PADFAA_FLAG || row.padfaa_flag,
          FLAG_EFFECTIVE_DATE: row.FLAG_EFFECTIVE_DATE || row.flag_effective_date,
          ...row // Include all other fields
        }));
        setAccounts(mappedAccounts);
      } else {
        setError(result.error || 'Failed to load flagged accounts');
      }
    } catch (err) {
      setError('Failed to load flagged accounts');
      console.error('Error loading accounts:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load review history
  const loadReviewHistory = async () => {
    // In development mode without sessionId, skip loading reviews
    const urlParams = new URLSearchParams(window.location.search);
    const isDevMode = urlParams.get('isDevMode') === 'true';

    if (isDevMode && !executionContext?.sessionId) {
      // No mock reviews in development
      setReviews([]);
      return;
    }

    try {
      const result = await apiClient.snowflakeExecuteQuery('get_padffa_reviews');

      if (result.success && result.data) {
        // Map the data (assuming column names are uppercase)
        const mappedReviews = (result.data.rows || []).map((row: any) => ({
          id: row.ID || row.id,
          account_id: row.ACCOUNT_ID || row.account_id,
          review_status: row.REVIEW_STATUS || row.review_status,
          reviewed_by: row.REVIEWED_BY || row.reviewed_by,
          reviewed_at: row.REVIEWED_AT || row.reviewed_at,
          notes: row.NOTES || row.notes,
          override_flag: row.OVERRIDE_FLAG || row.override_flag,
          override_reason: row.OVERRIDE_REASON || row.override_reason,
        }));
        setReviews(mappedReviews);
      }
    } catch (err) {
      console.error('Error loading review history:', err);
    }
  };

  // Load override history
  const loadOverrides = async () => {
    // In development mode without sessionId, skip loading overrides
    const urlParams = new URLSearchParams(window.location.search);
    const isDevMode = urlParams.get('isDevMode') === 'true';

    if (isDevMode && !executionContext?.sessionId) {
      // No mock overrides in development
      setOverrides([]);
      return;
    }

    try {
      const result = await apiClient.snowflakeExecuteQuery('get_padffa_overrides');

      if (result.success && result.data) {
        // Map the data (assuming column names are uppercase)
        const mappedOverrides = (result.data.rows || []).map((row: any) => ({
          id: row.ID || row.id,
          account_id: row.ACCOUNT_ID || row.account_id,
          original_flag: row.ORIGINAL_FLAG || row.original_flag,
          override_flag: row.OVERRIDE_FLAG || row.override_flag,
          override_reason: row.OVERRIDE_REASON || row.override_reason,
          reviewed_by: row.REVIEWED_BY || row.reviewed_by,
          reviewed_at: row.REVIEWED_AT || row.reviewed_at,
          notes: row.NOTES || row.notes,
          salesforce_sync_status: row.SALESFORCE_SYNC_STATUS || row.salesforce_sync_status,
          salesforce_sync_at: row.SALESFORCE_SYNC_AT || row.salesforce_sync_at,
          salesforce_sync_error: row.SALESFORCE_SYNC_ERROR || row.salesforce_sync_error,
        }));
        setOverrides(mappedOverrides);
      }
    } catch (err) {
      console.error('Error loading overrides:', err);
    }
  };

  // Filter for net new accounts (not reviewed or overridden yet)
  const getNetNewAccounts = () => {
    const reviewedAccountIds = new Set(reviews.map(r => r.account_id));
    const overriddenAccountIds = new Set(overrides.map(o => o.account_id));
    return accounts.filter(account =>
      !reviewedAccountIds.has(account.ACCOUNT_ID) &&
      !overriddenAccountIds.has(account.ACCOUNT_ID)
    );
  };

  // Get flag color for display
  const getFlagColor = (flag: string) => {
    switch (flag) {
      case 'Black': return 'error';
      case 'Red': return 'error';
      case 'Yellow': return 'warning';
      case 'Green': return 'success';
      default: return 'default';
    }
  };

  // Handle account selection for review
  const handleAccountClick = (account: PadffaAccount) => {
    setSelectedAccount(account);
    setReviewDialogOpen(true);
  };

  // Handle review actions
  const handleReviewAction = (action: 'confirm' | 'override') => {
    setReviewAction(action);
    if (action === 'override') {
      setOverrideFlag('Green'); // Default to clearing the flag
      setOverrideReason('');
    }
  };

  // Submit review
  const handleSubmitReview = async () => {
    if (!selectedAccount || !reviewAction) return;

    // In development mode without sessionId, simulate success
    const urlParams = new URLSearchParams(window.location.search);
    const isDevMode = urlParams.get('isDevMode') === 'true';

    if (isDevMode && !executionContext?.sessionId) {
      setSnackbar({
        open: true,
        message: `Account ${reviewAction === 'confirm' ? 'confirmed' : 'overridden'} successfully (DEV MODE)`,
        severity: 'success'
      });

      // Reset dialog
      setReviewDialogOpen(false);
      setSelectedAccount(null);
      setReviewAction(null);
      setReviewNotes('');
      setOverrideFlag('Green');
      setOverrideReason('');

      // Reload data (which will show mock data again)
      await loadFlaggedAccounts();
      return;
    }

    try {
      const reviewId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      if (reviewAction === 'confirm') {
        // For confirmations: save to reviews table only (no Salesforce sync needed)
        const reviewData = {
          id: reviewId,
          account_id: selectedAccount.ACCOUNT_ID,
          review_status: 'confirmed',
          reviewed_by: 'Legal Team', // TODO: Get from context
          reviewed_at: new Date().toISOString(),
          notes: reviewNotes
        };

        const result = await apiClient.snowflakeExecuteQuery('insert_padffa_review', reviewData);

        if (!result.success) {
          throw new Error(result.error || 'Failed to save review');
        }

      } else if (reviewAction === 'override') {
        // For overrides: save to overrides table AND sync to Salesforce
        const overrideData = {
          id: reviewId,
          account_id: selectedAccount.ACCOUNT_ID,
          original_flag: selectedAccount.PADFAA_FLAG,
          override_flag: overrideFlag,
          override_reason: overrideReason,
          reviewed_by: 'Legal Team', // TODO: Get from context
          reviewed_at: new Date().toISOString(),
          notes: reviewNotes,
          salesforce_sync_status: 'pending'
        };

        // Save override to Snowflake
        const overrideResult = await apiClient.snowflakeExecuteQuery('insert_padffa_override', overrideData);

        if (!overrideResult.success) {
          throw new Error(overrideResult.error || 'Failed to save override');
        }

        // Sync to Salesforce - update PADFAA_Compliance_Risk__c field
        try {
          const salesforceResult = await apiClient.callTool('salesforce-updateSalesforceRecord', {
            objectType: 'Account',
            recordId: selectedAccount.ACCOUNT_ID, // Assuming ACCOUNT_ID is the Salesforce Account ID
            recordData: {
              PADFAA_Compliance_Risk__c: overrideFlag
            }
          });

          if (salesforceResult.success) {
            // Update sync status to completed
            await apiClient.snowflakeExecuteQuery('update_padffa_override_sync_status', {
              id: reviewId,
              salesforce_sync_status: 'completed',
              salesforce_sync_at: new Date().toISOString(),
              salesforce_sync_error: null
            });
          } else {
            // Update sync status to failed
            await apiClient.snowflakeExecuteQuery('update_padffa_override_sync_status', {
              id: reviewId,
              salesforce_sync_status: 'failed',
              salesforce_sync_at: new Date().toISOString(),
              salesforce_sync_error: salesforceResult.errors?.join(', ') || 'Unknown Salesforce error'
            });
            console.error('Salesforce sync failed:', salesforceResult.errors);
          }
        } catch (salesforceError) {
          // Update sync status to failed
          await apiClient.snowflakeExecuteQuery('update_padffa_override_sync_status', {
            id: reviewId,
            salesforce_sync_status: 'failed',
            salesforce_sync_at: new Date().toISOString(),
            salesforce_sync_error: salesforceError.message || 'Salesforce sync error'
          });
          console.error('Salesforce sync error:', salesforceError);
        }
      }

      setSnackbar({
        open: true,
        message: `Account ${reviewAction === 'confirm' ? 'confirmed' : 'overridden'} successfully`,
        severity: 'success'
      });

      // Reset dialog
      setReviewDialogOpen(false);
      setSelectedAccount(null);
      setReviewAction(null);
      setReviewNotes('');
      setOverrideFlag('Green');
      setOverrideReason('');

      // Reload data
      await loadFlaggedAccounts();
      await loadReviewHistory();
      await loadOverrides();

    } catch (err) {
      setSnackbar({
        open: true,
        message: 'Failed to save review',
        severity: 'error'
      });
      console.error('Error saving review:', err);
    }
  };

  // Close review dialog
  const handleCloseReviewDialog = () => {
    setReviewDialogOpen(false);
    setSelectedAccount(null);
    setReviewAction(null);
    setReviewNotes('');
    setOverrideFlag('Green');
    setOverrideReason('');
  };

  // Load data on mount
  useEffect(() => {
    const fetchExecutionContext = async () => {
      try {
        const context = await apiClient.getExecutionContext();
        setExecutionContext(context.data);
      } catch (error) {
        console.error("Failed to fetch execution context:", error);
        setError("Failed to initialize microapp context");
      }
    };

    fetchExecutionContext();
  }, [apiClient]);

  // Load data after execution context is available
  useEffect(() => {
    if (executionContext) {
      loadFlaggedAccounts();
      loadReviewHistory();
      loadOverrides();
    }
  }, [executionContext]);

  const netNewAccounts = getNetNewAccounts();

  if (loading || !executionContext) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
        <Button
          size="small"
          onClick={loadFlaggedAccounts}
          sx={{ ml: 2 }}
          startIcon={<RefreshIcon />}
        >
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          PADFFA Compliance Review
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => {
            loadFlaggedAccounts();
            loadReviewHistory();
            loadOverrides();
          }}
        >
          Refresh
        </Button>
      </Box>

      <Typography variant="body1" color="text.secondary" mb={3}>
        Review net new accounts flagged for PADFFA compliance risks. {netNewAccounts.length} accounts require review.
      </Typography>

      <Grid container spacing={3}>
        {netNewAccounts.map((account) => (
          <Grid item xs={12} sm={6} md={4} key={account.ACCOUNT_ID}>
            <Card
              elevation={3}
              sx={{
                height: '100%',
                transition: 'all 0.3s ease',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 }
              }}
            >
              <CardActionArea onClick={() => handleAccountClick(account)}>
                <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box display="flex" alignItems="center" mb={2}>
                    <FlagIcon sx={{ fontSize: 48, mr: 2, color: `${getFlagColor(account.PADFAA_FLAG)}.main` }} />
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        {account.ACCOUNT_NAME}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        ID: {account.ACCOUNT_ID}
                      </Typography>
                    </Box>
                  </Box>
                  <Divider sx={{ mb: 2 }} />
                  <Stack direction="row" spacing={1} mb={2}>
                    <Chip
                      label={account.PADFAA_FLAG}
                      color={getFlagColor(account.PADFAA_FLAG)}
                      size="small"
                    />
                    <Chip
                      label={new Date(account.FLAG_EFFECTIVE_DATE).toLocaleDateString()}
                      size="small"
                      variant="outlined"
                    />
                  </Stack>
                  <Typography variant="body2" sx={{ flexGrow: 1, mb: 2 }}>
                    Flagged on {new Date(account.FLAG_EFFECTIVE_DATE).toLocaleDateString()}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {netNewAccounts.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', mt: 3 }}>
          <Typography variant="h6" color="text.secondary">
            No new accounts require review
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            All flagged accounts have been reviewed by the legal team.
          </Typography>
        </Paper>
      )}

      {/* Review Dialog */}
      <Dialog
        open={reviewDialogOpen}
        onClose={handleCloseReviewDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Review Account: {selectedAccount?.ACCOUNT_NAME}
        </DialogTitle>
        <DialogContent>
          {selectedAccount && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Account Details
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <TextField
                    label="Account ID"
                    value={selectedAccount.ACCOUNT_ID}
                    fullWidth
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Account Name"
                    value={selectedAccount.ACCOUNT_NAME}
                    fullWidth
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Current Flag"
                    value={selectedAccount.PADFAA_FLAG}
                    fullWidth
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Flag Effective Date"
                    value={new Date(selectedAccount.FLAG_EFFECTIVE_DATE).toLocaleDateString()}
                    fullWidth
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
              </Grid>

              {!reviewAction && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Review Action
                  </Typography>
                  <Stack direction="row" spacing={2}>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      onClick={() => handleReviewAction('confirm')}
                    >
                      Confirm Flag
                    </Button>
                    <Button
                      variant="outlined"
                      color="warning"
                      startIcon={<EditIcon />}
                      onClick={() => handleReviewAction('override')}
                    >
                      Override Flag
                    </Button>
                  </Stack>
                </Box>
              )}

              {reviewAction === 'confirm' && (
                <Box>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    You are confirming the current {selectedAccount.PADFAA_FLAG} flag for this account.
                  </Alert>
                  <TextField
                    label="Review Notes"
                    multiline
                    rows={3}
                    fullWidth
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Add any notes about this confirmation..."
                  />
                </Box>
              )}

              {reviewAction === 'override' && (
                <Box>
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    You are overriding the current flag. This will change the compliance status.
                  </Alert>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <FormControl fullWidth>
                        <InputLabel>New Flag</InputLabel>
                        <Select
                          value={overrideFlag}
                          label="New Flag"
                          onChange={(e) => setOverrideFlag(e.target.value as any)}
                        >
                          <MenuItem value="Green">Green (Clear)</MenuItem>
                          <MenuItem value="Yellow">Yellow</MenuItem>
                          <MenuItem value="Red">Red</MenuItem>
                          <MenuItem value="Black">Black</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        label="Override Reason"
                        fullWidth
                        value={overrideReason}
                        onChange={(e) => setOverrideReason(e.target.value)}
                        placeholder="Reason for override..."
                        required
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label="Review Notes"
                        multiline
                        rows={3}
                        fullWidth
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Additional notes about this override..."
                      />
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseReviewDialog}>Cancel</Button>
          {reviewAction && (
            <Button
              onClick={handleSubmitReview}
              variant="contained"
              disabled={reviewAction === 'override' && !overrideReason.trim()}
            >
              {reviewAction === 'confirm' ? 'Confirm' : 'Override'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PadffaCompliance;
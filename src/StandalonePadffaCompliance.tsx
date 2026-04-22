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
  Tooltip,
  ThemeProvider,
  createTheme
} from '@mui/material';
import {
  Flag as FlagIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

// Create a theme
const theme = createTheme();

interface PadffaAccount {
  ACCOUNT_ID: string;
  ACCOUNT_NAME: string;
  PADFAA_FLAG: 'Red' | 'Yellow' | 'Black';
  FLAG_EFFECTIVE_DATE: string;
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

const StandalonePadffaCompliance: React.FC = () => {
  // State for accounts and reviews
  const [accounts, setAccounts] = useState<PadffaAccount[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);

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

  // Load mock flagged accounts
  const loadFlaggedAccounts = async () => {
    setLoading(true);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock data for demonstration
    setAccounts([
      {
        ACCOUNT_ID: '001ABC123',
        ACCOUNT_NAME: 'TechCorp Solutions',
        PADFAA_FLAG: 'Red',
        FLAG_EFFECTIVE_DATE: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      {
        ACCOUNT_ID: '001DEF456',
        ACCOUNT_NAME: 'Global Industries Ltd',
        PADFAA_FLAG: 'Yellow',
        FLAG_EFFECTIVE_DATE: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      {
        ACCOUNT_ID: '001GHI789',
        ACCOUNT_NAME: 'DataFlow Systems',
        PADFAA_FLAG: 'Black',
        FLAG_EFFECTIVE_DATE: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      {
        ACCOUNT_ID: '001JKL012',
        ACCOUNT_NAME: 'InnovateNow Inc',
        PADFAA_FLAG: 'Red',
        FLAG_EFFECTIVE_DATE: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
    ]);

    setLoading(false);
  };

  // Filter for net new accounts (not reviewed yet)
  const getNetNewAccounts = () => {
    const reviewedAccountIds = new Set(reviews.map(r => r.account_id));
    return accounts.filter(account => !reviewedAccountIds.has(account.ACCOUNT_ID));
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
      setOverrideFlag('Green');
      setOverrideReason('');
    }
  };

  // Submit review
  const handleSubmitReview = async () => {
    if (!selectedAccount || !reviewAction) return;

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    const reviewData: ReviewRecord = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      account_id: selectedAccount.ACCOUNT_ID,
      review_status: reviewAction,
      reviewed_by: 'Legal Team',
      reviewed_at: new Date().toISOString(),
      notes: reviewNotes,
      ...(reviewAction === 'override' && {
        override_flag: overrideFlag,
        override_reason: overrideReason
      })
    };

    // Add to reviews
    setReviews(prev => [...prev, reviewData]);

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
    loadFlaggedAccounts();
  }, []);

  const netNewAccounts = getNetNewAccounts();

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1">
            PADFFA Compliance Review (Standalone Demo)
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadFlaggedAccounts}
          >
            Refresh
          </Button>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          This is a standalone demo version. In production, this microapp connects to Snowflake and Salesforce.
        </Alert>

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
    </ThemeProvider>
  );
};

export default StandalonePadffaCompliance;</content>
<parameter name="filePath">/Users/kramer.hope/Desktop/padffa-legal-review/src/StandalonePadffaCompliance.tsx
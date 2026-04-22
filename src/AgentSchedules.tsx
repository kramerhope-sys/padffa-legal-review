import { useMicroAppContext, useRouteNotification, AgentResponse, AgentResponseWithSchema, AgentScheduleResponse, ScheduleChatHistoryResponse, ChatUser, MicroAppExecutionContext } from '@zoominfo-chat/micro-app-core';
import { useEffect, useState, useCallback } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Box,
  TextField,
  Button,
  Alert,
  Divider,
  CircularProgress,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Checkbox,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Autocomplete,
  Link,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import HistoryIcon from '@mui/icons-material/History';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

/** Convert a Temporal calendar-based scheduleSpec to a readable string */
function describeScheduleSpec(spec: any): string {
  if (!spec) return 'N/A';
  if (spec.cronExpressions?.length) {
    return spec.cronExpressions.join(', ');
  }
  if (spec.calendars?.length) {
    return spec.calendars.map((cal: any) => {
      const parts: string[] = [];
      if (cal.hour !== undefined && cal.minute !== undefined) {
        parts.push(`${String(cal.hour).padStart(2, '0')}:${String(cal.minute).padStart(2, '0')}`);
      }
      if (cal.dayOfWeek?.length) {
        parts.push(cal.dayOfWeek.join(', '));
      }
      if (cal.month?.length) {
        parts.push(`months: ${cal.month.join(', ')}`);
      }
      if (cal.dayOfMonth?.length) {
        parts.push(`days: ${cal.dayOfMonth.join(', ')}`);
      }
      return parts.join(' | ') || JSON.stringify(cal);
    }).join('; ');
  }
  return JSON.stringify(spec);
}

/** Generate skeleton JSON from an agent parameter schema */
function buildDefaultParams(schema?: AgentResponseWithSchema['userParameterSchema']): string {
  if (!schema?.keys || Object.keys(schema.keys).length === 0) return '{}';
  const obj: Record<string, any> = {};
  for (const [key, def] of Object.entries(schema.keys)) {
    if (def.flags?.default !== undefined) {
      obj[key] = def.flags.default;
    } else if (def.type === 'number') {
      obj[key] = 0;
    } else {
      obj[key] = '';
    }
  }
  return JSON.stringify(obj, null, 2);
}

/** Agent list view (index route) with schedule summary */
function AgentList() {
  const { apiClient } = useMicroAppContext();
  const navigate = useNavigate();
  const [agents, setAgents] = useState<AgentResponse[] | null>(null);
  const [mySchedules, setMySchedules] = useState<AgentScheduleResponse[] | null>(null);
  const [schedulesByAgent, setSchedulesByAgent] = useState<Record<string, AgentScheduleResponse[]>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [agentsRes, schedulesRes] = await Promise.all([
          apiClient.getAgents(),
          apiClient.getMyAgentSchedules(),
        ]);
        if (agentsRes.success) {
          setAgents(agentsRes.data);
        } else {
          setError(agentsRes.error || 'Unknown error fetching agents');
        }
        if (schedulesRes.success) {
          setMySchedules(schedulesRes.data);
          // Group schedules by agentId for the agent list display
          const scheduleMap: Record<string, AgentScheduleResponse[]> = {};
          for (const schedule of schedulesRes.data) {
            const agentId = schedule.agent?.agentId?.toString() || '';
            if (!scheduleMap[agentId]) scheduleMap[agentId] = [];
            scheduleMap[agentId].push(schedule);
          }
          setSchedulesByAgent(scheduleMap);
        }
      } catch (err) {
        setError('Error fetching data: ' + (err instanceof Error ? err.message : String(err)));
      }
    })();
  }, [apiClient]);

  if (error) {
    return (
      <Paper sx={{ p: 4 }}>
        <Alert severity="error">Error loading data: {error}</Alert>
      </Paper>
    );
  }

  if (!agents) {
    return (
      <Paper sx={{ p: 4 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <CircularProgress size={20} />
          <Typography>Loading agents...</Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>Agent Schedules</Typography>

      {/* My Schedules summary table */}
      {mySchedules && mySchedules.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>My Schedules</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Agent</TableCell>
                  <TableCell>Schedule</TableCell>
                  <TableCell>Notifications</TableCell>
                  <TableCell>Created</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mySchedules.map((schedule) => (
                  <TableRow
                    key={schedule.executionScheduleId}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => schedule.agent?.agentId && navigate(`agent/${schedule.agent.agentId}`)}
                  >
                    <TableCell>{schedule.name}</TableCell>
                    <TableCell>
                      {schedule.agent ? (
                        <Chip label={schedule.agent.name} size="small" variant="outlined" />
                      ) : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <code>{describeScheduleSpec(schedule.scheduleSpec)}</code>
                    </TableCell>
                    <TableCell>
                      {schedule.notificationTools?.map(tool => (
                        <Chip key={tool} label={tool} size="small" sx={{ mr: 0.5 }} />
                      ))}
                    </TableCell>
                    <TableCell>{schedule.createdAt ? new Date(schedule.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Typography variant="body1" sx={{ mb: 3 }}>
        Select an agent to manage its schedules:
      </Typography>
      {agents.length === 0 ? (
        <Alert severity="info">No agents available.</Alert>
      ) : (
        <List>
          {agents.map((agent, index) => {
            const schedules = schedulesByAgent[agent.agentId] || [];
            return (
              <div key={agent.agentId}>
                <ListItem disablePadding>
                  <ListItemButton onClick={() => navigate(`agent/${agent.agentId}`)}>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {agent.name}
                          <Chip label={agent.modelProvider} size="small" />
                          <Chip
                            label={`${schedules.length} schedule${schedules.length !== 1 ? 's' : ''}`}
                            size="small"
                            variant="outlined"
                            color={schedules.length > 0 ? 'success' : 'default'}
                          />
                        </Box>
                      }
                      secondary={
                        <Box component="span">
                          <Typography variant="body2" component="span" color="text.secondary">
                            {agent.description}
                          </Typography>
                          {schedules.length > 0 && (
                            <Box component="span" sx={{ display: 'block', mt: 0.5 }}>
                              {schedules.map((s) => (
                                <Chip
                                  key={s.executionScheduleId}
                                  label={`${s.name}: ${describeScheduleSpec(s.scheduleSpec)}`}
                                  size="small"
                                  variant="outlined"
                                  sx={{ mr: 0.5, mb: 0.5 }}
                                />
                              ))}
                            </Box>
                          )}
                        </Box>
                      }
                    />
                  </ListItemButton>
                </ListItem>
                {index < agents.length - 1 && <Divider />}
              </div>
            );
          })}
        </List>
      )}
    </Paper>
  );
}

/** Schedule management view for a specific agent */
function AgentScheduleView() {
  const { agentId } = useParams<{ agentId: string }>();
  const { apiClient } = useMicroAppContext();
  const navigate = useNavigate();

  // Agent info
  const [agent, setAgent] = useState<AgentResponseWithSchema | null>(null);
  const [agentLoading, setAgentLoading] = useState(true);
  const [agentError, setAgentError] = useState<string | null>(null);

  // Users for subscriber picker
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [contextLocale, setContextLocale] = useState('en-US');
  const [contextTimeZone, setContextTimeZone] = useState('America/New_York');

  // Schedule list
  const [schedules, setSchedules] = useState<AgentScheduleResponse[] | null>(null);
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [schedulesError, setSchedulesError] = useState<string | null>(null);

  // Create/Edit form
  const [showForm, setShowForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<AgentScheduleResponse | null>(null);
  const [formName, setFormName] = useState('');
  const [formCron, setFormCron] = useState('0 9 * * 1-5');
  const [formNotifyEmail, setFormNotifyEmail] = useState(false);
  const [formNotifySlack, setFormNotifySlack] = useState(false);
  const [formSubscribers, setFormSubscribers] = useState<ChatUser[]>([]);
  const [formUserParams, setFormUserParams] = useState('{}');
  const [formSystemParams, setFormSystemParams] = useState('{}');
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Action results
  const [actionResult, setActionResult] = useState<{ success: boolean; message: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Chat histories dialog
  const [showHistories, setShowHistories] = useState(false);
  const [historiesScheduleId, setHistoriesScheduleId] = useState<number | null>(null);
  const [chatHistories, setChatHistories] = useState<ScheduleChatHistoryResponse[] | null>(null);
  const [historiesLoading, setHistoriesLoading] = useState(false);
  const [historiesError, setHistoriesError] = useState<string | null>(null);
  const [historiesPage, setHistoriesPage] = useState(1);
  const [historiesPageSize] = useState(10);
  const [historiesPagination, setHistoriesPagination] = useState<{ total: number; totalPages: number; hasNextPage: boolean; hasPreviousPage: boolean } | null>(null);

  // Delete confirmation
  const [deleteConfirmSchedule, setDeleteConfirmSchedule] = useState<AgentScheduleResponse | null>(null);

  // Detail dialog
  const [showDetail, setShowDetail] = useState(false);
  const [detailSchedule, setDetailSchedule] = useState<AgentScheduleResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const numericAgentId = Number(agentId);

  // Load agent details, users, execution context, and schedules on mount
  useEffect(() => {
    (async () => {
      try {
        const [agentRes, usersRes, ctxRes] = await Promise.all([
          apiClient.getAgent(numericAgentId),
          apiClient.getUsers(),
          apiClient.getExecutionContext(),
        ]);
        if (agentRes.success) {
          setAgent(agentRes.data);
        } else {
          setAgentError(agentRes.error || 'Error loading agent');
        }
        if (usersRes.success) {
          setUsers(usersRes.data);
        }
        if (ctxRes.success) {
          setContextLocale(ctxRes.data.locale);
          setContextTimeZone(ctxRes.data.timeZone);
        }
      } catch (err) {
        setAgentError('Error: ' + (err instanceof Error ? err.message : String(err)));
      } finally {
        setAgentLoading(false);
      }
    })();
  }, [apiClient, numericAgentId]);

  const loadSchedules = useCallback(async () => {
    setSchedulesLoading(true);
    setSchedulesError(null);
    try {
      const response = await apiClient.getSchedulesByAgentId(numericAgentId);
      if (response.success) {
        setSchedules(response.data);
      } else {
        setSchedulesError(response.error || 'Error loading schedules');
      }
    } catch (err) {
      setSchedulesError('Error loading schedules: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setSchedulesLoading(false);
    }
  }, [apiClient, numericAgentId]);

  // Load schedules once agent is loaded
  useEffect(() => {
    if (!agentLoading && !agentError) {
      loadSchedules();
    }
  }, [agentLoading, agentError, loadSchedules]);

  const resetForm = useCallback(() => {
    setEditingSchedule(null);
    setFormName('');
    setFormCron('0 9 * * 1-5');
setFormNotifyEmail(false);
    setFormNotifySlack(false);
    setFormSubscribers([]);
    // Pre-fill from agent schema
    setFormUserParams(agent ? buildDefaultParams(agent.userParameterSchema) : '{}');
    setFormSystemParams(agent ? buildDefaultParams(agent.systemParameterSchema) : '{}');
    setFormError(null);
  }, [agent]);

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = async (schedule: AgentScheduleResponse) => {
    // Fetch full schedule detail so subscriberUserIds is populated
    // (the list endpoint does not include the subscribers relation)
    let fullSchedule = schedule;
    try {
      const detailRes = await apiClient.getAgentSchedule(schedule.executionScheduleId);
      if (detailRes.success) {
        fullSchedule = detailRes.data;
      }
    } catch {
      // Fall back to list data if detail fetch fails
    }

    setEditingSchedule(fullSchedule);
    setFormName(fullSchedule.name);
    setFormCron(fullSchedule.scheduleSpec?.cronExpressions?.[0] || '');
    setFormNotifyEmail(fullSchedule.notificationTools?.includes('Email') || false);
    setFormNotifySlack(fullSchedule.notificationTools?.includes('Slack') || false);
    // Map subscriber IDs to user objects
    const subscriberUsers = (fullSchedule.subscriberUserIds || [])
      .map(id => users.find(u => u.id === id))
      .filter((u): u is ChatUser => u !== undefined);
    setFormSubscribers(subscriberUsers);
    setFormUserParams(JSON.stringify(fullSchedule.userAgentParameters || {}, null, 2));
    setFormSystemParams(JSON.stringify(fullSchedule.systemAgentParameters || {}, null, 2));
    setFormError(null);
    setShowForm(true);
  };

  const handleFormSave = async () => {
    setFormSaving(true);
    setFormError(null);

    let userParams: Record<string, any>;
    let systemParams: Record<string, any>;
    try {
      userParams = JSON.parse(formUserParams);
      systemParams = JSON.parse(formSystemParams);
    } catch {
      setFormError('Invalid JSON in parameters');
      setFormSaving(false);
      return;
    }

    const notificationTools: ('Email' | 'Slack')[] = [];
    if (formNotifyEmail) notificationTools.push('Email');
    if (formNotifySlack) notificationTools.push('Slack');

    const subscriberUserIds = formSubscribers.map(u => u.id);

    try {
      if (editingSchedule) {
        const updatePayload: any = {
          name: formName,
          localeAndTimeZone: { locale: contextLocale, timeZone: contextTimeZone },
          notificationTools,
          subscriberUserIds,
          userAgentParameters: userParams,
          systemAgentParameters: systemParams,
        };
        // Only send scheduleSpec if the user entered a new cron expression
        if (formCron.trim()) {
          updatePayload.scheduleSpec = { cronExpressions: [formCron] };
        }
        const response = await apiClient.updateAgentSchedule(editingSchedule.executionScheduleId, updatePayload);
        if (response.success) {
          setShowForm(false);
          setActionResult({ success: true, message: 'Schedule updated successfully' });
          loadSchedules();
        } else {
          setFormError(response.error || 'Error updating schedule');
        }
      } else {
        const response = await apiClient.createAgentSchedule({
          name: formName,
          scheduleSpec: { cronExpressions: [formCron] },
          localeAndTimeZone: { locale: contextLocale, timeZone: contextTimeZone },
          notificationTools,
          subscriberUserIds,
          agentId: numericAgentId,
          userAgentParameters: userParams,
          systemAgentParameters: systemParams,
        });
        if (response.success) {
          setShowForm(false);
          setActionResult({ success: true, message: 'Schedule created successfully' });
          loadSchedules();
        } else {
          setFormError(response.error || 'Error creating schedule');
        }
      }
    } catch (err) {
      setFormError('Error saving schedule: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setFormSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmSchedule) return;
    const scheduleId = deleteConfirmSchedule.executionScheduleId;
    setDeleteConfirmSchedule(null);
    setActionLoading(true);
    setActionResult(null);
    try {
      const response = await apiClient.deleteAgentSchedule(scheduleId);
      if (response.success) {
        setActionResult({ success: true, message: 'Schedule deleted successfully' });
        loadSchedules();
      } else {
        setActionResult({ success: false, message: response.error || 'Error deleting schedule' });
      }
    } catch (err) {
      setActionResult({ success: false, message: 'Error: ' + (err instanceof Error ? err.message : String(err)) });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRunNow = async (scheduleId: number) => {
    setActionLoading(true);
    setActionResult(null);
    try {
      const response = await apiClient.runAgentScheduleNow(scheduleId);
      if (response.success) {
        setActionResult({ success: true, message: 'Schedule triggered successfully' });
      } else {
        setActionResult({ success: false, message: response.error || 'Error triggering schedule' });
      }
    } catch (err) {
      setActionResult({ success: false, message: 'Error: ' + (err instanceof Error ? err.message : String(err)) });
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewDetail = async (scheduleId: number) => {
    setDetailLoading(true);
    setDetailSchedule(null);
    setShowDetail(true);
    try {
      const response = await apiClient.getAgentSchedule(scheduleId);
      if (response.success) {
        setDetailSchedule(response.data);
      }
    } catch {
      // Will show null state
    } finally {
      setDetailLoading(false);
    }
  };

  const handleViewHistories = async (scheduleId: number) => {
    setHistoriesScheduleId(scheduleId);
    setChatHistories(null);
    setHistoriesError(null);
    setHistoriesPage(1);
    setShowHistories(true);
    await loadHistories(scheduleId, 1);
  };

  const loadHistories = async (scheduleId: number, page: number) => {
    setHistoriesLoading(true);
    setHistoriesError(null);
    try {
      const response = await apiClient.getAgentScheduleChatHistories(scheduleId, page, historiesPageSize);
      if (response.success) {
        setChatHistories(response.data.data);
        setHistoriesPagination(response.data.pagination);
      } else {
        setHistoriesError(response.error || 'Error loading chat histories');
      }
    } catch (err) {
      setHistoriesError('Error: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setHistoriesLoading(false);
    }
  };

  const handleHistoriesPageChange = (newPage: number) => {
    if (historiesScheduleId === null) return;
    setHistoriesPage(newPage);
    loadHistories(historiesScheduleId, newPage);
  };

  if (agentLoading) {
    return (
      <Paper sx={{ p: 4 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <CircularProgress size={20} />
          <Typography>Loading agent...</Typography>
        </Box>
      </Paper>
    );
  }

  if (agentError || !agent) {
    return (
      <Paper sx={{ p: 4 }}>
        <Alert severity="error">{agentError || 'Agent not found'}</Alert>
        <Button sx={{ mt: 2 }} variant="outlined" onClick={() => navigate('..')}>
          Back to Agents
        </Button>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={() => navigate('..')} title="Back to Agents">
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">Agent Schedules</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" onClick={openCreateForm}>
            Create Schedule
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadSchedules}
            disabled={schedulesLoading}
          >
            Refresh
          </Button>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Typography variant="subtitle1">{agent.name}</Typography>
        <Chip label={agent.modelProvider} size="small" color="primary" />
      </Box>

      {actionResult && (
        <Alert severity={actionResult.success ? 'success' : 'error'} sx={{ mb: 2 }} onClose={() => setActionResult(null)}>
          {actionResult.message}
        </Alert>
      )}

      {schedulesError && (
        <Alert severity="error" sx={{ mb: 2 }}>{schedulesError}</Alert>
      )}

      {schedulesLoading ? (
        <Box display="flex" alignItems="center" gap={2}>
          <CircularProgress size={20} />
          <Typography>Loading schedules...</Typography>
        </Box>
      ) : schedules && schedules.length === 0 ? (
        <Alert severity="info">No schedules found for this agent.</Alert>
      ) : schedules ? (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Schedule</TableCell>
                <TableCell>Notifications</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {schedules.map((schedule) => (
                <TableRow key={schedule.executionScheduleId} hover>
                  <TableCell>{schedule.executionScheduleId}</TableCell>
                  <TableCell>
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => handleViewDetail(schedule.executionScheduleId)}
                    >
                      {schedule.name}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <code>{describeScheduleSpec(schedule.scheduleSpec)}</code>
                  </TableCell>
                  <TableCell>
                    {schedule.notificationTools?.map(tool => (
                      <Chip key={tool} label={tool} size="small" sx={{ mr: 0.5 }} />
                    ))}
                  </TableCell>
                  <TableCell>{schedule.createdAt ? new Date(schedule.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" onClick={() => openEditForm(schedule)} title="Edit">
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleRunNow(schedule.executionScheduleId)} disabled={actionLoading} title="Run Now">
                        <PlayArrowIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleViewHistories(schedule.executionScheduleId)} title="Chat Histories">
                        <HistoryIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => setDeleteConfirmSchedule(schedule)} disabled={actionLoading} color="error" title="Delete">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}

      {/* Create/Edit Dialog */}
      <Dialog open={showForm} onClose={() => setShowForm(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">{editingSchedule ? 'Edit Schedule' : 'Create Schedule'}</Typography>
            <IconButton onClick={() => setShowForm(false)}><CloseIcon /></IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Schedule Name *"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              {editingSchedule && !editingSchedule.scheduleSpec?.cronExpressions?.length && (
                <Alert severity="info" sx={{ mb: 1 }}>
                  Current schedule: {describeScheduleSpec(editingSchedule.scheduleSpec)}. Enter a new cron expression to change it.
                </Alert>
              )}
              <TextField
                fullWidth
                label={editingSchedule ? 'New Cron Expression' : 'Cron Expression *'}
                placeholder="0 9 * * 1-5"
                value={formCron}
                onChange={(e) => setFormCron(e.target.value)}
                helperText={
                  <Box component="span" sx={{ display: 'block', mt: 0.5 }}>
                    <Typography variant="caption" component="span" sx={{ display: 'block' }}>Format: minute hour day month weekday</Typography>
                    <Typography variant="caption" component="span" sx={{ display: 'block', mt: 0.5 }}>Examples:</Typography>
                    <Typography variant="caption" component="span" sx={{ display: 'block', fontFamily: 'monospace' }}>0 9 * * *{'     '}— Daily at 9 AM</Typography>
                    <Typography variant="caption" component="span" sx={{ display: 'block', fontFamily: 'monospace' }}>0 9 * * 1-5{'   '}— Weekdays at 9 AM</Typography>
                    <Typography variant="caption" component="span" sx={{ display: 'block', fontFamily: 'monospace' }}>0 */2 * * *{'   '}— Every 2 hours</Typography>
                    <Typography variant="caption" component="span" sx={{ display: 'block', fontFamily: 'monospace' }}>0 0 1 * *{'     '}— 1st of month at midnight</Typography>
                  </Box>
                }
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Notification Tools</Typography>
              <FormControlLabel
                control={<Checkbox checked={formNotifyEmail} onChange={(e) => setFormNotifyEmail(e.target.checked)} />}
                label="Email"
              />
              <FormControlLabel
                control={<Checkbox checked={formNotifySlack} onChange={(e) => setFormNotifySlack(e.target.checked)} />}
                label="Slack"
              />
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                multiple
                options={users}
                value={formSubscribers}
                onChange={(_e, newValue) => setFormSubscribers(newValue)}
                getOptionLabel={(option) => `${option.name} (${option.email})`}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Notification Recipients"
                    helperText="Users who will receive notifications when this schedule completes (you will automatically receive notifications)"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option.id}
                      label={option.name}
                      size="small"
                    />
                  ))
                }
              />
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>User Agent Parameters (JSON)</Typography>
              <TextField
                fullWidth
                multiline
                rows={6}
                value={formUserParams}
                onChange={(e) => setFormUserParams(e.target.value)}
                sx={{ '& .MuiInputBase-input': { fontFamily: 'monospace', fontSize: '0.875rem' } }}
              />
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>System Agent Parameters (JSON)</Typography>
              <TextField
                fullWidth
                multiline
                rows={6}
                value={formSystemParams}
                onChange={(e) => setFormSystemParams(e.target.value)}
                sx={{ '& .MuiInputBase-input': { fontFamily: 'monospace', fontSize: '0.875rem' } }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowForm(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleFormSave}
            disabled={formSaving || !formName || (!editingSchedule && !formCron)}
          >
            {formSaving ? <CircularProgress size={20} /> : editingSchedule ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={showDetail} onClose={() => setShowDetail(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Schedule Details</Typography>
            <IconButton onClick={() => setShowDetail(false)}><CloseIcon /></IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {detailLoading ? (
            <Box display="flex" alignItems="center" gap={2}>
              <CircularProgress size={20} />
              <Typography>Loading...</Typography>
            </Box>
          ) : detailSchedule ? (
            <Box sx={{ '& pre': { bgcolor: '#f5f5f5', p: 2, borderRadius: 1, overflow: 'auto', fontSize: '0.8rem' } }}>
              <pre>{JSON.stringify(detailSchedule, null, 2)}</pre>
            </Box>
          ) : (
            <Alert severity="error">Failed to load schedule details</Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDetail(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmSchedule !== null} onClose={() => setDeleteConfirmSchedule(null)} maxWidth="sm">
        <DialogTitle>Delete Schedule</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the schedule "{deleteConfirmSchedule?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmSchedule(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Chat Histories Dialog */}
      <Dialog open={showHistories} onClose={() => setShowHistories(false)} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Chat Histories (Schedule #{historiesScheduleId})</Typography>
            <IconButton onClick={() => setShowHistories(false)}><CloseIcon /></IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {historiesError && <Alert severity="error" sx={{ mb: 2 }}>{historiesError}</Alert>}

          {historiesLoading ? (
            <Box display="flex" alignItems="center" gap={2}>
              <CircularProgress size={20} />
              <Typography>Loading chat histories...</Typography>
            </Box>
          ) : chatHistories && chatHistories.length === 0 ? (
            <Alert severity="info">No chat histories found for this schedule.</Alert>
          ) : chatHistories ? (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell>Link</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {chatHistories.map((history) => (
                    <TableRow key={history.chatHistoryId} hover>
                      <TableCell>{history.chatHistoryId}</TableCell>
                      <TableCell>{history.name}</TableCell>
                      <TableCell>{new Date(history.createdAt).toLocaleString()}</TableCell>
                      <TableCell>
                        {history.url && (
                          <Link href={history.url} target="_blank" rel="noopener noreferrer">
                            View
                          </Link>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : null}
        </DialogContent>
        <DialogActions>
          {historiesPagination && historiesPagination.total > 0 && (
            <>
              <Button
                disabled={historiesLoading || !historiesPagination.hasPreviousPage}
                onClick={() => handleHistoriesPageChange(historiesPage - 1)}
              >
                Previous
              </Button>
              <Typography variant="body2" sx={{ mx: 2 }}>
                Page {historiesPage} of {historiesPagination.totalPages} ({historiesPagination.total} total)
              </Typography>
              <Button
                disabled={historiesLoading || !historiesPagination.hasNextPage}
                onClick={() => handleHistoriesPageChange(historiesPage + 1)}
              >
                Next
              </Button>
            </>
          )}
          <Button onClick={() => setShowHistories(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

/** Root component with routing and deep-link notification */
export function AgentSchedules() {
  const { notifyRouteChange } = useRouteNotification();
  const location = useLocation();

  useEffect(() => {
    notifyRouteChange(location.pathname);
  }, [location, notifyRouteChange]);

  return (
    <Routes>
      <Route index element={<AgentList />} />
      <Route path="agent/:agentId" element={<AgentScheduleView />} />
    </Routes>
  );
}

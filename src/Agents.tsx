import { useMicroAppContext, AgentResponse, AgentResponseWithSchema, AgentExecutionStatusResponse } from '@zoominfo-chat/micro-app-core';
import { useEffect, useState, useRef } from 'react';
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
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Badge,
  IconButton,
  Tooltip
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import QueueIcon from '@mui/icons-material/Queue';
import { AgentExecutionResults } from './AgentExecutionResults';

interface AgentExecutionResult {
  success: boolean;
  data?: AgentExecutionStatusResponse;
  error?: string;
}

interface QueuedExecution {
  id: string;
  agentId: number;
  agentName: string;
  executionId?: number;
  status: 'Pending' | 'Running' | 'Succeeded' | 'Failed';
  params: {
    modelVersion: string;
    userParameters: Record<string, any>;
    systemParameters: Record<string, any>;
  };
  result?: AgentExecutionStatusResponse;
  error?: string;
  addedAt: Date;
}

export function Agents() {
  const { apiClient } = useMicroAppContext();
  const [agents, setAgents] = useState<AgentResponse[] | null>(null);
  const [agentError, setAgentError] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<AgentResponse | null>(null);
  const [agentDetails, setAgentDetails] = useState<AgentResponseWithSchema | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [modelVersion, setModelVersion] = useState<string>('claude-sonnet-4-6');
  const [userParameters, setUserParameters] = useState<Record<string, any>>({});
  const [systemParameters, setSystemParameters] = useState<Record<string, any>>({});
  const [jsonArguments, setJsonArguments] = useState<string>('{}');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [executionResult, setExecutionResult] = useState<AgentExecutionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  // Queue state
  const [executionQueue, setExecutionQueue] = useState<QueuedExecution[]>([]);
  const [selectedQueueItem, setSelectedQueueItem] = useState<QueuedExecution | null>(null);
  const [showResultsDialog, setShowResultsDialog] = useState(false);
  const monitoringIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await apiClient.getAgents();
        if (response.success) {
          setAgents(response.data);
        } else {
          setAgentError(response.error || 'Unknown error fetching agents');
        }
      } catch (error) {
        setAgentError('Error fetching agents: ' + (error instanceof Error ? error.message : String(error)));
      }
    };
    fetchAgents();
  }, [apiClient]);

  const handleAgentSelect = async (agent: AgentResponse) => {
    setSelectedAgent(agent);
    setLoadingDetails(true);
    setUserParameters({});
    setSystemParameters({});
    setJsonArguments('{"userParameters": {}, "systemParameters": {}}');
    setJsonError(null);
    setExecutionResult(null);
    setAgentDetails(null);

    try {
      const response = await apiClient.getAgent(Number(agent.agentId));
      if (response.success) {
        setAgentDetails(response.data);
      } else {
        setAgentError(response.error || 'Error loading agent details');
      }
    } catch (error) {
      setAgentError('Error loading agent details: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleUserParameterChange = (paramName: string, value: string) => {
    const newParams = {
      ...userParameters,
      [paramName]: value
    };
    setUserParameters(newParams);
    updateJsonRepresentation(newParams, systemParameters);
  };

  const handleSystemParameterChange = (paramName: string, value: string) => {
    const newParams = {
      ...systemParameters,
      [paramName]: value
    };
    setSystemParameters(newParams);
    updateJsonRepresentation(userParameters, newParams);
  };

  const updateJsonRepresentation = (userParams: Record<string, any>, systemParams: Record<string, any>) => {
    try {
      const jsonObj = {
        userParameters: userParams,
        systemParameters: systemParams
      };
      setJsonArguments(JSON.stringify(jsonObj, null, 2));
      setJsonError(null);
    } catch (error) {
      setJsonError('Error serializing arguments to JSON');
    }
  };

  const handleJsonChange = (jsonString: string) => {
    setJsonArguments(jsonString);
    
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.userParameters) {
        setUserParameters(parsed.userParameters);
      }
      if (parsed.systemParameters) {
        setSystemParameters(parsed.systemParameters);
      }
      setJsonError(null);
    } catch (error) {
      setJsonError('Invalid JSON format');
    }
  };

  const getParametersForExecution = () => {
    // If there's a JSON error, use form parameters, otherwise use parsed JSON
    if (jsonError) {
      return { userParameters, systemParameters };
    }
    
    try {
      const parsed = JSON.parse(jsonArguments);
      return {
        userParameters: parsed.userParameters || {},
        systemParameters: parsed.systemParameters || {}
      };
    } catch {
      return { userParameters, systemParameters };
    }
  };

  const handleExecuteAgent = async () => {
    if (!selectedAgent) return;

    const controller = new AbortController();
    setAbortController(controller);
    setIsExecuting(true);
    setExecutionResult(null);

    try {
      const params = getParametersForExecution();
      const result = await apiClient.executeAgentSync(
        Number(selectedAgent.agentId),
        {
          userAgentParameters: params.userParameters,
          systemAgentParameters: params.systemParameters
        },
        10, // secondsBetweenPollingRequests
        5,  // maxMinutesToWait
        controller.signal
      );
      // Transform the result to match our interface (null -> undefined)
      setExecutionResult({
        success: result.success,
        data: result.data || undefined,
        error: result.error
      });
    } catch (error) {
      setExecutionResult({
        success: false,
        error: 'Error executing agent: ' + (error instanceof Error ? error.message : String(error))
      });
    } finally {
      setIsExecuting(false);
      setAbortController(null);
    }
  };

  const handleCancelExecution = () => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }
  };

  // Queue management functions
  const addToQueue = async () => {
    if (!selectedAgent) return;

    const params = getParametersForExecution();
    const queueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const newQueueItem: QueuedExecution = {
      id: queueId,
      agentId: Number(selectedAgent.agentId),
      agentName: selectedAgent.name,
      status: 'Pending',
      params: {
        modelVersion,
        userParameters: params.userParameters,
        systemParameters: params.systemParameters
      },
      addedAt: new Date()
    };

    setExecutionQueue(prev => [...prev, newQueueItem]);

    // Start the execution
    try {
      const result = await apiClient.executeAgentAsync(
        Number(selectedAgent.agentId),
        {
          userAgentParameters: params.userParameters,
          systemAgentParameters: params.systemParameters
        }
      );

      if (result.success && result.data?.executionId) {
        setExecutionQueue(prev =>
          prev.map(item =>
            item.id === queueId
              ? { ...item, executionId: result.data!.executionId, status: 'Running' }
              : item
          )
        );
      } else {
        setExecutionQueue(prev =>
          prev.map(item =>
            item.id === queueId
              ? { ...item, status: 'Failed', error: result.error || 'Failed to start execution' }
              : item
          )
        );
      }
    } catch (error) {
      setExecutionQueue(prev =>
        prev.map(item =>
          item.id === queueId
            ? { ...item, status: 'Failed', error: error instanceof Error ? error.message : 'Unknown error' }
            : item
        )
      );
    }
  };

  const monitorQueue = async () => {
    const runningItems = executionQueue.filter(
      item => item.status === 'Running' && item.executionId
    );

    for (const item of runningItems) {
      try {
        const statusResponse = await apiClient.getAgentExecutionStatus(
          item.agentId,
          item.executionId!
        );

        if (statusResponse.success && statusResponse.data) {
          const status = statusResponse.data.status;
          
          if (status === 'Succeeded' || status === 'Failed') {
            setExecutionQueue(prev =>
              prev.map(queueItem =>
                queueItem.id === item.id
                  ? {
                      ...queueItem,
                      status: status,
                      result: statusResponse.data,
                      error: status === 'Failed' ? 'Execution failed' : undefined
                    }
                  : queueItem
              )
            );
          }
        }
      } catch (error) {
        console.error('Error monitoring queue item:', error);
      }
    }
  };

  // Start/stop monitoring
  useEffect(() => {
    const hasRunningItems = executionQueue.some(item => item.status === 'Running');
    
    if (hasRunningItems && !monitoringIntervalRef.current) {
      monitoringIntervalRef.current = setInterval(monitorQueue, 5000); // Check every 5 seconds
    } else if (!hasRunningItems && monitoringIntervalRef.current) {
      clearInterval(monitoringIntervalRef.current);
      monitoringIntervalRef.current = null;
    }

    return () => {
      if (monitoringIntervalRef.current) {
        clearInterval(monitoringIntervalRef.current);
        monitoringIntervalRef.current = null;
      }
    };
  }, [executionQueue]);

  const handleQueueItemClick = (item: QueuedExecution) => {
    setSelectedQueueItem(item);
    setShowResultsDialog(true);
  };

  const removeFromQueue = (queueId: string) => {
    setExecutionQueue(prev => prev.filter(item => item.id !== queueId));
  };

  const renderParameterFields = (
    schema: AgentResponseWithSchema['userParameterSchema'] | AgentResponseWithSchema['systemParameterSchema'],
    values: Record<string, any>,
    onChange: (paramName: string, value: string) => void,
    title: string
  ) => {
    if (!schema || !schema.keys || Object.keys(schema.keys).length === 0) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          No {title.toLowerCase()} required.
        </Typography>
      );
    }

    return (
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
          {title}
        </Typography>
        {Object.entries(schema.keys).map(([paramName, paramSchema]: [string, any]) => {
          const isRequired = paramSchema.flags?.presence === 'required';
          const defaultValue = paramSchema.flags?.default;
          
          return (
            <TextField
              key={paramName}
              fullWidth
              label={`${paramName}${isRequired ? ' *' : ''}`}
              helperText={defaultValue ? `Default: ${defaultValue}` : undefined}
              value={values[paramName] || ''}
              onChange={(e) => onChange(paramName, e.target.value)}
              sx={{ mb: 2 }}
              placeholder={defaultValue || ''}
            />
          );
        })}
      </Box>
    );
  };

  const renderAgentInterface = () => {
    if (!selectedAgent) return null;

    if (loadingDetails) {
      return (
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <CircularProgress size={20} />
          <Typography>Loading agent details...</Typography>
        </Box>
      );
    }

    if (!agentDetails) {
      return (
        <Alert severity="error" sx={{ mt: 2 }}>
          Failed to load agent details
        </Alert>
      );
    }

    return (
      <Box sx={{ mt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant="h6">
            {selectedAgent.name}
          </Typography>
          <Chip label={selectedAgent.modelProvider} size="small" color="primary" />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {selectedAgent.description}
        </Typography>

        <Grid container spacing={3}>
          {/* Left side - Form */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Parameters
                </Typography>

                <TextField
                  fullWidth
                  label="Model Version *"
                  value={modelVersion}
                  onChange={(e) => setModelVersion(e.target.value)}
                  sx={{ mb: 3 }}
                  helperText="The model version to use for execution"
                />

                {renderParameterFields(
                  agentDetails.userParameterSchema,
                  userParameters,
                  handleUserParameterChange,
                  'User Parameters'
                )}

                <Divider sx={{ my: 2 }} />

                {renderParameterFields(
                  agentDetails.systemParameterSchema,
                  systemParameters,
                  handleSystemParameterChange,
                  'System Parameters'
                )}

                <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    onClick={handleExecuteAgent}
                    disabled={isExecuting || (jsonError !== null) || !modelVersion}
                    startIcon={<PlayArrowIcon />}
                  >
                    {isExecuting ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={20} color="inherit" />
                        <span>Executing...</span>
                      </Box>
                    ) : (
                      'Execute Now'
                    )}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={addToQueue}
                    disabled={(jsonError !== null) || !modelVersion}
                    startIcon={<QueueIcon />}
                  >
                    Add to Queue
                  </Button>
                  {isExecuting && (
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleCancelExecution}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setSelectedAgent(null);
                      setAgentDetails(null);
                    }}
                    disabled={isExecuting}
                  >
                    Back to Agents
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Right side - JSON Editor */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  JSON Arguments
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Edit the JSON that will be sent to the agent. Changes here will update the form fields.
                </Typography>
                
                <TextField
                  fullWidth
                  multiline
                  rows={18}
                  value={jsonArguments}
                  onChange={(e) => handleJsonChange(e.target.value)}
                  error={jsonError !== null}
                  helperText={jsonError || 'Valid JSON format'}
                  sx={{ 
                    mb: 2,
                    '& .MuiInputBase-input': {
                      fontFamily: 'monospace',
                      fontSize: '0.875rem'
                    }
                  }}
                />
                
                {jsonError && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {jsonError}
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Results section - full width below */}
        {executionResult && (
          <Box sx={{ mt: 3 }}>
            <Alert severity={executionResult.success ? 'success' : 'error'}>
              {executionResult.success ? 'Agent executed successfully!' : executionResult.error}
            </Alert>
            {executionResult.success && executionResult.data && (
              <Box sx={{ mt: 2 }}>
                <AgentExecutionResults result={executionResult.data} />
              </Box>
            )}
          </Box>
        )}
      </Box>
    );
  };

  if (agentError) {
    return (
      <Paper sx={{ p: 4 }}>
        <Alert severity="error">
          Error loading agents: {agentError}
        </Alert>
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

  const getStatusColor = (status: QueuedExecution['status']) => {
    switch (status) {
      case 'Succeeded': return 'success';
      case 'Failed': return 'error';
      case 'Running': return 'info';
      case 'Pending': return 'warning';
      default: return 'default';
    }
  };

  const renderResultsDialog = () => {
    if (!selectedQueueItem) return null;

    const canRemove = selectedQueueItem.status === 'Succeeded' || selectedQueueItem.status === 'Failed';

    return (
      <Dialog
        open={showResultsDialog}
        onClose={() => setShowResultsDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6">{selectedQueueItem.agentName}</Typography>
              <Chip 
                label={selectedQueueItem.status} 
                size="small" 
                color={getStatusColor(selectedQueueItem.status)}
                sx={{ mt: 1 }}
              />
            </Box>
            <IconButton onClick={() => setShowResultsDialog(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {selectedQueueItem.status === 'Pending' && (
            <Alert severity="info" sx={{ mb: 2 }}>
              This execution is pending and will start shortly...
            </Alert>
          )}
          {selectedQueueItem.status === 'Running' && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <span>This execution is currently running. It will be monitored until completion.</span>
              </Box>
            </Alert>
          )}
          {selectedQueueItem.error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {selectedQueueItem.error}
            </Alert>
          )}

          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
            Parameters:
          </Typography>
          <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
            <Typography variant="body2" color="text.secondary">
              <strong>Model Version:</strong> {selectedQueueItem.params.modelVersion}
            </Typography>
            {Object.keys(selectedQueueItem.params.userParameters).length > 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                <strong>User Parameters:</strong>
                <pre style={{ fontSize: '0.75rem', margin: '4px 0 0 0', overflow: 'auto' }}>
                  {JSON.stringify(selectedQueueItem.params.userParameters, null, 2)}
                </pre>
              </Typography>
            )}
            {Object.keys(selectedQueueItem.params.systemParameters).length > 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                <strong>System Parameters:</strong>
                <pre style={{ fontSize: '0.75rem', margin: '4px 0 0 0', overflow: 'auto' }}>
                  {JSON.stringify(selectedQueueItem.params.systemParameters, null, 2)}
                </pre>
              </Typography>
            )}
          </Paper>

          {selectedQueueItem.result && (
            <AgentExecutionResults result={selectedQueueItem.result} />
          )}
        </DialogContent>
        <DialogActions>
          {canRemove && (
            <Button 
              onClick={() => {
                removeFromQueue(selectedQueueItem.id);
                setShowResultsDialog(false);
                setSelectedQueueItem(null);
              }}
              color="error"
            >
              Remove from Queue
            </Button>
          )}
          <Button onClick={() => setShowResultsDialog(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const renderQueuePanel = () => {
    if (executionQueue.length === 0) return null;

    const formatParameters = (item: QueuedExecution) => {
      const parts: string[] = [];
      
      parts.push(`Model: ${item.params.modelVersion}`);
      
      const userParamCount = Object.keys(item.params.userParameters).length;
      const systemParamCount = Object.keys(item.params.systemParameters).length;
      
      if (userParamCount > 0) {
        const userParamPreview = Object.entries(item.params.userParameters)
          .slice(0, 2)
          .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
          .join(', ');
        parts.push(`User: ${userParamPreview}${userParamCount > 2 ? '...' : ''}`);
      }
      
      if (systemParamCount > 0) {
        const systemParamPreview = Object.entries(item.params.systemParameters)
          .slice(0, 2)
          .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
          .join(', ');
        parts.push(`System: ${systemParamPreview}${systemParamCount > 2 ? '...' : ''}`);
      }
      
      return parts.join(' | ');
    };

    return (
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Execution Queue</Typography>
          <Badge badgeContent={executionQueue.length} color="primary">
            <QueueIcon />
          </Badge>
        </Box>
        <List>
          {executionQueue.map((item, index) => (
            <div key={item.id}>
              <ListItem
                secondaryAction={
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {item.status === 'Running' && <CircularProgress size={20} />}
                    <Chip 
                      label={item.status} 
                      size="small" 
                      color={getStatusColor(item.status)}
                    />
                  </Box>
                }
              >
                <ListItemButton onClick={() => handleQueueItemClick(item)}>
                  <ListItemText
                    primary={item.agentName}
                    secondary={
                      <Box component="span">
                        <Typography variant="body2" component="span" sx={{ display: 'block' }}>
                          Added: {item.addedAt.toLocaleTimeString()}
                        </Typography>
                        <Typography variant="body2" component="span" sx={{ display: 'block', mt: 0.5, color: 'text.secondary', fontSize: '0.75rem' }}>
                          {formatParameters(item)}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
              {index < executionQueue.length - 1 && <Divider />}
            </div>
          ))}
        </List>
      </Paper>
    );
  };

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        MicroApp Agents
      </Typography>

      {renderQueuePanel()}
      {renderResultsDialog()}
      
      {!selectedAgent ? (
        <>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Select an agent from the list below to execute it:
          </Typography>
          
          {agents.length === 0 ? (
            <Alert severity="info">
              No agents available.
            </Alert>
          ) : (
            <List>
              {agents.map((agent, index) => (
                <div key={agent.agentId}>
                  <ListItem disablePadding>
                    <ListItemButton onClick={() => handleAgentSelect(agent)}>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {agent.name}
                            <Chip label={agent.modelProvider} size="small" />
                          </Box>
                        }
                        secondary={agent.description}
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < agents.length - 1 && <Divider />}
                </div>
              ))}
            </List>
          )}
        </>
      ) : (
        renderAgentInterface()
      )}
    </Paper>
  );
}

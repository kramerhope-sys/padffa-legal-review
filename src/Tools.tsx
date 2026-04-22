import { useMicroAppContext, McpToolDefinition } from '@zoominfo-chat/micro-app-core';
import { useEffect, useState } from 'react';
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
  Grid
} from '@mui/material';

interface ToolCallResult {
  success: boolean;
  data?: any;
  error?: string;
}

export default function Tools() {
  const { apiClient } = useMicroAppContext();
  const [tools, setTools] = useState<McpToolDefinition[] | null>(null);
  const [toolError, setToolError] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<McpToolDefinition | null>(null);
  const [toolArguments, setToolArguments] = useState<Record<string, any>>({});
  const [jsonArguments, setJsonArguments] = useState<string>('{}');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [toolResult, setToolResult] = useState<ToolCallResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    const getTools = async () => {
      try {
        const toolResponse = await apiClient.getTools();
        if (toolResponse.success) {
          setTools(toolResponse.data);
        } else {
          setToolError(toolResponse.error || 'Unknown error fetching tools');
        }
      } catch (error: any) {
        setToolError('Error fetching tools: ' + error.toString());
      }
    };
    getTools();
  }, [apiClient]);

  const handleToolSelect = (tool: McpToolDefinition) => {
    setSelectedTool(tool);
    setToolArguments({});
    setJsonArguments('{}');
    setJsonError(null);
    setToolResult(null);
  };

  const handleArgumentChange = (paramName: string, value: string) => {
    const newArgs = {
      ...toolArguments,
      [paramName]: value
    };
    setToolArguments(newArgs);
    
    // Update JSON representation
    try {
      setJsonArguments(JSON.stringify(newArgs, null, 2));
      setJsonError(null);
    } catch (error) {
      setJsonError('Error serializing arguments to JSON');
    }
  };

  const handleJsonChange = (jsonString: string) => {
    setJsonArguments(jsonString);
    
    try {
      const parsed = JSON.parse(jsonString);
      setToolArguments(parsed);
      setJsonError(null);
    } catch (error) {
      setJsonError('Invalid JSON format');
    }
  };

  const getArgumentsForExecution = () => {
    // If there's a JSON error, use form arguments, otherwise use parsed JSON
    if (jsonError) {
      return toolArguments;
    }
    
    try {
      return JSON.parse(jsonArguments);
    } catch {
      return toolArguments;
    }
  };

  const handleToolCall = async () => {
    if (!selectedTool) return;

    setIsExecuting(true);
    setToolResult(null);

    try {
      const argsToUse = getArgumentsForExecution();
      const result = await apiClient.callTool(selectedTool.name, argsToUse);
      setToolResult(result);
    } catch (error: any) {
      setToolResult({
        success: false,
        error: 'Error calling tool: ' + error.toString()
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const renderToolInterface = () => {
    if (!selectedTool) return null;

    const inputSchema = selectedTool.inputSchema;
    const properties = inputSchema?.properties || {};
    const required = inputSchema?.required || [];

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          {selectedTool.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {selectedTool.description}
        </Typography>

        <Grid container spacing={3}>
          {/* Left side - Form */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Parameters
                </Typography>
                
                {Object.keys(properties).length > 0 ? (
                  <Box sx={{ mb: 2 }}>
                    {Object.entries(properties).map(([paramName, paramSchema]: [string, any]) => (
                      <TextField
                        key={paramName}
                        fullWidth
                        label={`${paramName}${required.includes(paramName) ? ' *' : ''}`}
                        helperText={paramSchema.description}
                        value={toolArguments[paramName] || ''}
                        onChange={(e) => handleArgumentChange(paramName, e.target.value)}
                        sx={{ mb: 2 }}
                        multiline={paramSchema.type === 'string' && paramSchema.description?.includes('long')}
                        rows={paramSchema.type === 'string' && paramSchema.description?.includes('long') ? 3 : 1}
                      />
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    This tool requires no parameters.
                  </Typography>
                )}

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="contained"
                    onClick={handleToolCall}
                    disabled={isExecuting || (jsonError !== null)}
                    sx={{ mr: 1 }}
                  >
                    {isExecuting ? <CircularProgress size={20} /> : 'Execute Tool'}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => setSelectedTool(null)}
                  >
                    Back to Tools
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
                  Edit the JSON that will be sent to the tool. Changes here will update the form fields.
                </Typography>
                
                <TextField
                  fullWidth
                  multiline
                  rows={12}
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
        {toolResult && (
          <Box sx={{ mt: 3 }}>
            <Alert severity={toolResult.success ? 'success' : 'error'}>
              {toolResult.success ? 'Tool executed successfully!' : toolResult.error}
            </Alert>
            {toolResult.success && toolResult.data && (
              <Paper sx={{ mt: 2, p: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Result:
                </Typography>
                <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem' }}>
                  {typeof toolResult.data === 'string' 
                    ? toolResult.data 
                    : JSON.stringify(toolResult.data, null, 2)}
                </pre>
              </Paper>
            )}
          </Box>
        )}
      </Box>
    );
  };

  if (toolError) {
    return (
      <Paper sx={{ p: 4 }}>
        <Alert severity="error">
          Error loading tools: {toolError}
        </Alert>
      </Paper>
    );
  }

  if (!tools) {
    return (
      <Paper sx={{ p: 4 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <CircularProgress size={20} />
          <Typography>Loading tools...</Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        MicroApp Tools
      </Typography>
      
      {!selectedTool ? (
        <>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Select a tool from the list below to use it:
          </Typography>
          
          {tools.length === 0 ? (
            <Alert severity="info">
              No tools available.
            </Alert>
          ) : (
            <List>
              {tools.map((tool, index) => (
                <div key={tool.name}>
                  <ListItem disablePadding>
                    <ListItemButton onClick={() => handleToolSelect(tool)}>
                      <ListItemText
                        primary={`${tool.shortName} (${tool.name})`}
                        secondary={tool.description}
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < tools.length - 1 && <Divider />}
                </div>
              ))}
            </List>
          )}
        </>
      ) : (
        renderToolInterface()
      )}
    </Paper>
  );
}

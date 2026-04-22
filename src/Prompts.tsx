import { useState } from "react";
import { useMicroAppContext } from "@zoominfo-chat/micro-app-core";
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    CircularProgress
} from "@mui/material";
import { Subscription } from "rxjs";

export const Prompts = () => {
    const { apiClient } = useMicroAppContext();
    const [prompt, setPrompt] = useState("");
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [streamResult, setStreamResult] = useState<string>("");
    const [streaming, setStreaming] = useState(false);
    const [streamSubscription, setStreamSubscription] = useState<Subscription | null>(null);

    const handleSubmit = async () => {
        if (!prompt.trim()) return;
        
        setLoading(true);
        setStreamResult(""); // Clear stream result when sync button is pressed
        try {
            const response = await apiClient.executePromptSync({
                userPrompt: prompt
            });
            setResult(response);
        } catch (error) {
            setResult({ error: error instanceof Error ? error.message : 'Unknown error' });
        } finally {
            setLoading(false);
        }
    };

    const handleStreamSubmit = () => {
        if (!prompt.trim()) return;
        
        setStreaming(true);
        setStreamResult("");
        setResult(null); // Clear sync result when stream button is pressed
        
        const subscription = apiClient.executePromptStream({
            userPrompt: prompt
        }).subscribe({
            next: (data) => {
                setStreamResult(prev => prev + JSON.stringify(data, null, 2) + '\n');
            },
            error: (error) => {
                setStreamResult(prev => prev + `Error: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
                setStreaming(false);
                setStreamSubscription(null);
            },
            complete: () => {
                setStreaming(false);
                setStreamSubscription(null);
            }
        });
        
        setStreamSubscription(subscription);
    };

    const handleStopStream = () => {
        if (streamSubscription) {
            streamSubscription.unsubscribe();
            setStreamSubscription(null);
            setStreaming(false);
        }
    };

    return (
        <Box>
            <Typography variant="h4" component="h2" gutterBottom>
                Prompt Execution
            </Typography>
            
            <Box sx={{ marginBottom: 3 }}>
                <TextField
                    multiline
                    rows={6}
                    fullWidth
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter your prompt here..."
                    variant="outlined"
                    sx={{
                        '& .MuiInputBase-input': {
                            fontFamily: 'monospace',
                            fontSize: '14px'
                        }
                    }}
                />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, marginBottom: 3 }}>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading || streaming || !prompt.trim()}
                    startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                    {loading ? 'Executing...' : 'Execute Prompt Sync'}
                </Button>
                
                <Button
                    variant="contained"
                    color="secondary"
                    onClick={streaming ? handleStopStream : handleStreamSubmit}
                    disabled={loading || !prompt.trim()}
                    startIcon={streaming ? <CircularProgress size={20} /> : null}
                >
                    {streaming ? 'Stop Stream' : 'Execute Prompt Stream'}
                </Button>
            </Box>

            {result && (
                <Box sx={{ marginBottom: 3 }}>
                    <Typography variant="h5" component="h3" gutterBottom>
                        Sync Result:
                    </Typography>
                    <Paper 
                        elevation={1}
                        sx={{
                            padding: 2,
                            backgroundColor: 'background.paper',
                            overflow: 'auto',
                            maxHeight: '500px'
                        }}
                    >
                        <Typography
                            component="pre"
                            sx={{
                                fontSize: '12px',
                                fontFamily: 'monospace',
                                whiteSpace: 'pre-wrap',
                                margin: 0
                            }}
                        >
                            {JSON.stringify(result, null, 2)}
                        </Typography>
                    </Paper>
                </Box>
            )}

            {(streaming || streamResult) && (
                <Box>
                    <Typography variant="h5" component="h3" gutterBottom>
                        Stream Result:
                    </Typography>
                    <Paper 
                        elevation={1}
                        sx={{
                            padding: 2,
                            backgroundColor: 'background.paper',
                            overflow: 'auto',
                            maxHeight: '500px'
                        }}
                    >
                        <pre
                            style={{
                                fontSize: '12px',
                                fontFamily: 'monospace',
                                whiteSpace: 'pre-wrap',
                                margin: 0
                            }}
                        >
                            {streamResult}
                        </pre>
                    </Paper>
                </Box>
            )}
        </Box>
    );
};

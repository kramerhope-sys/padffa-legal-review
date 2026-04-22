import { useState } from "react";
import { useMicroAppContext } from "@zoominfo-chat/micro-app-core";
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    CircularProgress,
    MenuItem,
    Select,
    FormControl,
    InputLabel
} from "@mui/material";

export const ZoomInfoApi = () => {
    const { apiClient } = useMicroAppContext();
    const [url, setUrl] = useState("https://dozi-account-ai-data-resolution-api.zios-apps-primary.prd.zi-int.com/api/v1/tenant/brief");
    const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'>('GET');
    const [requestData, setRequestData] = useState("");
    const [headers, setHeaders] = useState('{"accept": "application/json", "application-id": "wt"}');
    const [queryParams, setQueryParams] = useState("");
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!url.trim()) return;

        setLoading(true);
        try {
            // Parse JSON inputs
            let parsedData = requestData;
            let parsedHeaders;
            let parsedQueryParams;

            try {
                parsedData = requestData.trim() ? JSON.parse(requestData) : undefined;
            } catch (e) {
                //throw new Error('Invalid JSON in Request Data');
            }

            try {
                parsedHeaders = headers.trim() ? JSON.parse(headers) : undefined;
            } catch (e) {
                throw new Error('Invalid JSON in Headers');
            }

            try {
                parsedQueryParams = queryParams.trim() ? JSON.parse(queryParams) : undefined;
            } catch (e) {
                throw new Error('Invalid JSON in Query Params');
            }

            const response = await apiClient.callZoomInfoApi(
                url,
                method,
                {
                    data: parsedData,
                    headers: parsedHeaders,
                    queryParams: parsedQueryParams
                }
            );
            setResult(response);
        } catch (error) {
            setResult({ error: error instanceof Error ? error.message : 'Unknown error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box>
            <Typography variant="h4" component="h2" gutterBottom>
                ZoomInfo API Proxy
            </Typography>

            <Typography variant="h5" component="h3" gutterBottom>
                Proxy requests to any .zi-int or .zi-ext hosted APIs
            </Typography>

            <Box sx={{ marginBottom: 3 }}>
                <TextField
                    fullWidth
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://dozi-account-ai-data-resolution-api.zios-apps-primary.prd.zi-int.com/api/v1/tenant/brief"
                    label="API URL"
                    variant="outlined"
                    sx={{ marginBottom: 2 }}
                />

                <FormControl fullWidth sx={{ marginBottom: 2 }}>
                    <InputLabel>HTTP Method</InputLabel>
                    <Select
                        value={method}
                        label="HTTP Method"
                        onChange={(e) => setMethod(e.target.value as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE')}
                    >
                        <MenuItem value="GET">GET</MenuItem>
                        <MenuItem value="POST">POST</MenuItem>
                        <MenuItem value="PUT">PUT</MenuItem>
                        <MenuItem value="PATCH">PATCH</MenuItem>
                        <MenuItem value="DELETE">DELETE</MenuItem>
                    </Select>
                </FormControl>

                <TextField
                    multiline
                    rows={4}
                    fullWidth
                    value={queryParams}
                    onChange={(e) => setQueryParams(e.target.value)}
                    placeholder='{"param1": "value1", "param2": "value2"}'
                    label="Query Parameters (JSON)"
                    variant="outlined"
                    sx={{
                        marginBottom: 2,
                        '& .MuiInputBase-input': {
                            fontFamily: 'monospace',
                            fontSize: '14px'
                        }
                    }}
                />

                {method !== 'GET' && (
                    <TextField
                        multiline
                        rows={4}
                        fullWidth
                        value={requestData}
                        onChange={(e) => setRequestData(e.target.value)}
                        placeholder='{"key": "value"}'
                        label="Request Data (JSON, empty, or string)"
                        variant="outlined"
                        sx={{
                            marginBottom: 2,
                            '& .MuiInputBase-input': {
                                fontFamily: 'monospace',
                                fontSize: '14px'
                            }
                        }}
                    />
                )}

                <TextField
                    multiline
                    rows={3}
                    fullWidth
                    value={headers}
                    onChange={(e) => setHeaders(e.target.value)}
                    placeholder='{"accept": "application/json", "application-id": "wt"}'
                    label="Custom Headers (JSON)"
                    variant="outlined"
                    sx={{
                        '& .MuiInputBase-input': {
                            fontFamily: 'monospace',
                            fontSize: '14px'
                        }
                    }}
                />
            </Box>

            <Box sx={{ marginBottom: 3 }}>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading || !url.trim()}
                    startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                    {loading ? 'Calling API...' : 'Call ZoomInfo API'}
                </Button>
            </Box>

            {result && (
                <Box>
                    <Typography variant="h5" component="h3" gutterBottom>
                        API Response:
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
        </Box>
    );
};
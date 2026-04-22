import { useState, useEffect } from "react";
import { useMicroAppContext } from "@zoominfo-chat/micro-app-core";
import { MicroAppEnv } from "@zoominfo-chat/micro-app-core";
import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    Chip,
    Alert,
    Divider,
    Link,
    CircularProgress
} from "@mui/material";

export const ExecutionContext = () => {
    const { apiClient } = useMicroAppContext();
    const [executionContext, setExecutionContext] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchExecutionContext = async () => {
            try {
                const context = await apiClient.getExecutionContext();
                setExecutionContext(context.data);
            } catch (error) {
                console.error("Failed to fetch execution context:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchExecutionContext();
    }, [apiClient]);


    // Show loading state
    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <CircularProgress />
            </Box>
        );
    }

    // Check if critical data is missing
    const isMissingData = !executionContext || 
        !executionContext.sessionId || 
        !executionContext.baseApiUrl || 
        !executionContext.user;

    if (isMissingData) {
        return (
            <Box>
                <Typography variant="h4" component="h2" gutterBottom>
                    Execution Context
                </Typography>
                <Alert severity="error" sx={{ marginTop: 2 }}>
                    <Typography variant="h6" gutterBottom>
                        Missing Execution Context Data
                    </Typography>
                    <Typography>
                        Please reload the micro-app to initialize the execution context.
                    </Typography>
                </Alert>
            </Box>
        );
    }

    return (
        <Box>
            <Typography variant="h4" component="h2" gutterBottom>
                Execution Context
            </Typography>

            <Grid container spacing={3} sx={{ marginTop: 1 }}>
                {/* Application Info Card */}
                <Grid item xs={12} md={6}>
                    <Card elevation={3} sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom color="primary">
                                Application Info
                            </Typography>
                            <Divider sx={{ marginBottom: 2 }} />
                            
                            <Box sx={{ marginBottom: 1.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                    Session ID
                                </Typography>
                                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                    {executionContext.sessionId}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Environment
                                </Typography>
                                <Box sx={{ marginTop: 0.5 }}>
                                    <Chip 
                                        label={executionContext.env|| 'Unknown'} 
                                        color={executionContext.env === MicroAppEnv.Production ? 'error' : 'success'}
                                        size="small"
                                    />
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* User Info Card */}
                <Grid item xs={12} md={6}>
                    <Card elevation={3} sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom color="primary">
                                User Info
                            </Typography>
                            <Divider sx={{ marginBottom: 2 }} />

                            <Box sx={{ marginBottom: 1.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                    Name
                                </Typography>
                                <Typography variant="body1">
                                    {executionContext.user.name || 'N/A'}
                                </Typography>
                            </Box>

                            <Box sx={{ marginBottom: 1.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                    Email
                                </Typography>
                                <Typography variant="body1">
                                    {executionContext.user.email ? (
                                        <Link href={`mailto:${executionContext.user.email}`} underline="hover">
                                            {executionContext.user.email}
                                        </Link>
                                    ) : 'N/A'}
                                </Typography>
                            </Box>

                        </CardContent>
                    </Card>
                </Grid>

                {/* Configuration Card */}
                <Grid item xs={12}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom color="primary">
                                Configuration
                            </Typography>
                            <Divider sx={{ marginBottom: 2 }} />

                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Base API URL
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                            {executionContext.baseApiUrl}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Chat URL
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                            {executionContext.chatUrl}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Time Zone
                                        </Typography>
                                        <Typography variant="body1">
                                            {executionContext.timeZone || 'N/A'}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Locale
                                        </Typography>
                                        <Typography variant="body1">
                                            {executionContext.locale || 'N/A'}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

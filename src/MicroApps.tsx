import { useState, useEffect } from "react";
import { MicroApp, useMicroAppContext } from "@zoominfo-chat/micro-app-core";
import {
    Box,
    Typography,
    Alert,
    CircularProgress,
    Card,
    CardContent,
    Grid,
    Chip,
    CardActionArea,
    Divider,
    Stack
} from "@mui/material";
import { Apps as AppsIcon } from "@mui/icons-material";

export const MicroApps = () => {
    const { apiClient } = useMicroAppContext();
    const [microApps, setMicroApps] = useState<MicroApp[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMicroApps = async () => {
            try {
                setLoading(true);
                const response = await apiClient.getAvailableMicroApps();
                
                if (response.success) {
                    setMicroApps(response.data);
                    setError(null);
                } else {
                    setError(response.error || "Failed to fetch micro apps");
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "An error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchMicroApps();
    }, [apiClient]);

    const handleMicroAppClick = (app: MicroApp) => {
        console.log("Opening micro app:", app);
        // Open the micro app URL in a new window
        window.open(app.url, '_blank', 'noopener,noreferrer');
    };

    return (
        <Box>
            <Typography variant="h4" component="h2" gutterBottom>
                Micro Apps
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
                Getting a list of Micro Apps within a Micro App is not typically needed, but a team has requested this functionality, so this page demonstrates it.
            </Alert>

            {loading && (
                <Box display="flex" justifyContent="center" p={3}>
                    <CircularProgress />
                </Box>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {!loading && !error && microApps.length === 0 && (
                <Card elevation={2} sx={{ p: 3, textAlign: 'center' }}>
                    <Typography color="text.secondary">
                        No micro apps found.
                    </Typography>
                </Card>
            )}

            {!loading && !error && microApps.length > 0 && (
                <Grid container spacing={3}>
                    {microApps.map((app) => (
                        <Grid item xs={12} sm={6} md={4} key={app.id}>
                            <Card 
                                elevation={3}
                                sx={{
                                    height: '100%',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 6,
                                    }
                                }}
                            >
                                <CardActionArea 
                                    onClick={() => handleMicroAppClick(app)}
                                    sx={{ height: '100%' }}
                                >
                                    <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                        {/* Header with icon and title */}
                                        <Box display="flex" alignItems="center" mb={2}>
                                            <AppsIcon 
                                                color="primary" 
                                                sx={{ fontSize: 48, mr: 2 }} 
                                            />
                                            <Box flex={1}>
                                                <Typography variant="h6" component="div" fontWeight={600}>
                                                    {app.name}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        
                                        <Divider sx={{ mb: 2 }} />
                                        
                                        {/* Description */}
                                        <Typography 
                                            variant="body2" 
                                            color="text.secondary"
                                            sx={{ mb: 2, flexGrow: 1, lineHeight: 1.6 }}
                                        >
                                            {app.description}
                                        </Typography>
                                        
                                        {/* Metadata section */}
                                        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                                            <Chip 
                                                label={`ID: ${app.id}`}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                            {app.createdBy && (
                                                <Chip 
                                                    label={`Created by: ${app.createdBy}`}
                                                    size="small"
                                                    color="default"
                                                    variant="outlined"
                                                />
                                            )}
                                        </Stack>
                                    </CardContent>
                                </CardActionArea>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
};

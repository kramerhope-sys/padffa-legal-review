import { useState, useEffect, useMemo } from "react";
import { useMicroAppContext, ChatUser } from "@zoominfo-chat/micro-app-core";
import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    Chip,
    Alert,
    CircularProgress,
    Avatar,
    TextField,
    InputAdornment,
    Fade,
    Paper,
    Divider,
    Stack,
    AlertTitle,
} from "@mui/material";
import {
    Search as SearchIcon,
    Email as EmailIcon,
    Badge as BadgeIcon,
    Person as PersonIcon,
    FilterList as FilterListIcon,
} from "@mui/icons-material";

const MIN_SEARCH_LENGTH = 2;
const MAX_RESULTS_DISPLAY = 50;

export const Users = () => {
    const { apiClient } = useMicroAppContext();
    const [users, setUsers] = useState<ChatUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const result = await apiClient.getUsers();
                if (result.success) {
                    // Filter out deleted users if the property exists
                    const activeUsers = result.data.filter((user: ChatUser) => 
                        !('isDeleted' in user) || !(user as any).isDeleted
                    );
                    setUsers(activeUsers);
                } else {
                    setError(result.error || "Failed to fetch users");
                }
            } catch (err) {
                setError("An error occurred while fetching users");
                console.error("Failed to fetch users:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUsers();
    }, [apiClient]);

    // Memoized filtered users - only compute when search term or users change
    const { filteredUsers, totalMatches, isSearchActive } = useMemo(() => {
        const trimmedSearch = searchTerm.trim();
        const isActive = trimmedSearch.length >= MIN_SEARCH_LENGTH;
        
        if (!isActive) {
            return { filteredUsers: [], totalMatches: 0, isSearchActive: false };
        }

        const searchLower = trimmedSearch.toLowerCase();
        const matches = users.filter(
            (user) =>
                user.name?.toLowerCase().includes(searchLower) ||
                user.email?.toLowerCase().includes(searchLower) ||
                (user.title && user.title.toLowerCase().includes(searchLower)) ||
                (user.department && user.department.toLowerCase().includes(searchLower))
        );

        return {
            filteredUsers: matches.slice(0, MAX_RESULTS_DISPLAY),
            totalMatches: matches.length,
            isSearchActive: true
        };
    }, [searchTerm, users]);

    // Generate avatar color based on user name
    const getAvatarColor = (name: string) => {
        const colors = [
            "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7",
            "#DFE6E9", "#A29BFE", "#FD79A8", "#FDCB6E", "#6C5CE7",
            "#00B894", "#E17055", "#74B9FF", "#A29BFE", "#FD79A8"
        ];
        const index = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
        return colors[index];
    };

    // Get initials from name
    const getInitials = (name: string) => {
        const parts = name.split(" ");
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    // Get unique departments with counts - memoized for performance
    const departmentStats = useMemo(() => {
        return users.reduce((acc, user) => {
            const dept = user.department || "Unknown";
            acc[dept] = (acc[dept] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
    }, [users]);

    if (isLoading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box>
                <Typography variant="h4" component="h2" gutterBottom>
                    Users
                </Typography>
                <Alert severity="error" sx={{ marginTop: 2 }}>
                    {error}
                </Alert>
            </Box>
        );
    }

    const showingLimitedResults = totalMatches > MAX_RESULTS_DISPLAY;

    return (
        <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                <Typography variant="h4" component="h2">
                    Team Directory
                </Typography>
                <Chip
                    icon={<PersonIcon />}
                    label={`${users.length.toLocaleString()} Total Users`}
                    color="primary"
                    variant="outlined"
                />
            </Box>

            {/* Stats Overview */}
            <Paper elevation={2} sx={{ padding: 3, marginBottom: 3, background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
                <Typography variant="h6" gutterBottom>
                    Department Overview
                </Typography>
                <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", gap: 1 }}>
                    {Object.entries(departmentStats)
                        .sort((a, b) => b[1] - a[1]) // Sort by count descending
                        .slice(0, 10) // Show top 10 departments
                        .map(([dept, count]) => (
                            <Chip
                                key={dept}
                                label={`${dept}: ${count}`}
                                sx={{
                                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                                    color: "white",
                                    fontWeight: 500,
                                }}
                            />
                        ))}
                    {Object.keys(departmentStats).length > 10 && (
                        <Chip
                            label={`+${Object.keys(departmentStats).length - 10} more`}
                            sx={{
                                backgroundColor: "rgba(255, 255, 255, 0.15)",
                                color: "white",
                                fontWeight: 400,
                            }}
                        />
                    )}
                </Stack>
            </Paper>

            {/* Search Bar */}
            <TextField
                fullWidth
                variant="outlined"
                placeholder={`Search users by name, email, title, or department (min ${MIN_SEARCH_LENGTH} characters)...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                }}
                sx={{ marginBottom: 3 }}
                autoFocus
            />

            {/* Results Info */}
            {isSearchActive && (
                <Box sx={{ marginBottom: 2 }}>
                    {showingLimitedResults ? (
                        <Alert severity="warning" icon={<FilterListIcon />}>
                            <AlertTitle>Showing Limited Results</AlertTitle>
                            Found {totalMatches.toLocaleString()} matching users, displaying first {MAX_RESULTS_DISPLAY}.
                            <strong> Please refine your search</strong> to see more specific results.
                        </Alert>
                    ) : totalMatches > 0 ? (
                        <Alert severity="success">
                            Found {totalMatches} user{totalMatches === 1 ? '' : 's'} matching your search.
                        </Alert>
                    ) : null}
                </Box>
            )}

            {/* User Cards Grid or Empty State */}
            {!isSearchActive ? (
                <Paper 
                    elevation={0} 
                    sx={{ 
                        padding: 6, 
                        textAlign: "center",
                        backgroundColor: "rgba(102, 126, 234, 0.05)",
                        border: "2px dashed rgba(102, 126, 234, 0.3)",
                        borderRadius: 2
                    }}
                >
                    <SearchIcon sx={{ fontSize: 64, color: "primary.main", opacity: 0.5, marginBottom: 2 }} />
                    <Typography variant="h5" gutterBottom color="primary">
                        Search to Find Users
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, margin: "0 auto" }}>
                        With {users.length.toLocaleString()} users in the directory, please use the search bar above to find specific team members.
                        Enter at least {MIN_SEARCH_LENGTH} characters to begin searching by name, email, title, or department.
                    </Typography>
                </Paper>
            ) : filteredUsers.length === 0 ? (
                <Alert severity="info">
                    No users found matching "<strong>{searchTerm}</strong>". Try a different search term.
                </Alert>
            ) : (
                <Grid container spacing={3}>
                    {filteredUsers.map((user, index) => (
                        <Fade in={true} timeout={300 + Math.min(index * 30, 1000)} key={user.id}>
                            <Grid item xs={12} sm={6} md={4} lg={3}>
                                <Card
                                    elevation={3}
                                    sx={{
                                        height: "100%",
                                        transition: "all 0.3s ease-in-out",
                                        "&:hover": {
                                            transform: "translateY(-8px)",
                                            boxShadow: 6,
                                        },
                                    }}
                                >
                                    <CardContent>
                                        {/* Avatar and Name */}
                                        <Box sx={{ display: "flex", alignItems: "center", marginBottom: 2 }}>
                                            <Avatar
                                                sx={{
                                                    width: 56,
                                                    height: 56,
                                                    backgroundColor: getAvatarColor(user.name),
                                                    fontSize: "1.25rem",
                                                    fontWeight: "bold",
                                                    marginRight: 2,
                                                }}
                                            >
                                                {getInitials(user.name)}
                                            </Avatar>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography
                                                    variant="h6"
                                                    component="div"
                                                    sx={{
                                                        fontWeight: 600,
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap",
                                                        fontSize: "1rem"
                                                    }}
                                                >
                                                    {user.name}
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                                                >
                                                    <BadgeIcon sx={{ fontSize: 14 }} />
                                                    ID: {(user as any).ziUserId || user.id}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Divider sx={{ marginBottom: 2 }} />

                                        {/* User Details */}
                                        <Box sx={{ marginBottom: 1.5 }}>
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Title
                                            </Typography>
                                            <Typography variant="body2" fontWeight={500}>
                                                {user.title || "N/A"}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ marginBottom: 1.5 }}>
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Department
                                            </Typography>
                                            <Chip
                                                label={user.department || "N/A"}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                                sx={{ marginTop: 0.5 }}
                                            />
                                        </Box>

                                        <Box>
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Email
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 0.5,
                                                    marginTop: 0.5,
                                                }}
                                            >
                                                <EmailIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                    component="a"
                                                    href={`mailto:${user.email}`}
                                                    color="primary"
                                                    style={{ textDecoration: "none" }}
                                                >
                                                    {user.email}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Fade>
                    ))}
                </Grid>
            )}
        </Box>
    );
};

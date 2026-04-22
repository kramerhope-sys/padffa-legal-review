import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Alert,
  Button,
  TextField,
  Card,
  CardContent,
  CardActions,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Chip,
} from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon, Add as AddIcon } from '@mui/icons-material';
import { MicroAppCapabilities, useMicroAppContext } from '@zoominfo-chat/micro-app-core';

interface FavoriteColor {
  id: number;
  name: string;
  color: string;
}

export function Snowflake() {
  const { hasCapability, apiClient } = useMicroAppContext();
  
  const [colors, setColors] = useState<FavoriteColor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [deletingColor, setDeletingColor] = useState<FavoriteColor | null>(null);
  const [editingColor, setEditingColor] = useState<FavoriteColor | null>(null);
  const [formData, setFormData] = useState({ name: '', color: '#3498db' });
  const hasSnowflakeCapability = hasCapability(MicroAppCapabilities.Snowflake);
  const [executionContext, setExecutionContext] = useState<any>(null);

    useEffect(() => {
        const fetchExecutionContext = async () => {
            try {
                const context = await apiClient.getExecutionContext();
                setExecutionContext(context.data);
            } catch (error) {
                console.error("Failed to fetch execution context:", error);
            }
        };

        fetchExecutionContext();
    }, [apiClient]);

  // Load colors on mount
  useEffect(() => {
    if (hasSnowflakeCapability) {
      loadColors();
    }
  }, [hasSnowflakeCapability]);

  const loadColors = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.snowflakeExecuteQuery<{ rows: any[] }>('get_favorite_colors');
      if (result.success) {
        // Snowflake returns column names in uppercase and values as strings, so we need to map them
        const mappedColors = (result.data?.rows || []).map((row: any) => ({
          id: parseInt(row.ID, 10), // Convert string ID to number
          name: row.NAME,
          color: row.COLOR,
        }));
        setColors(mappedColors);
      } else {
        // Check if the error is due to table not existing
        alert(result.error);
        const errorMessage = result.error || 'Failed to load favorite colors';
        if (errorMessage.toLowerCase().includes('does not exist')) {
          setError('TABLE_NOT_FOUND');
        } else {
          setError(errorMessage);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (color?: FavoriteColor) => {
    if (color) {
      setEditingColor(color);
      setFormData({ name: color.name, color: color.color });
    } else {
      setEditingColor(null);
      setFormData({ name: '', color: '#3498db' });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingColor(null);
    setFormData({ name: '', color: '#3498db' });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (editingColor) {
        // Update existing color
        const result = await apiClient.snowflakeExecuteQuery(
          'update_favorite_color',
          {
            id: editingColor.id,
            name: formData.name,
            color: formData.color,
          }
        );
        if (result.success) {
          await loadColors();
          handleCloseDialog();
        } else {
          setError(result.error || 'Failed to update color');
        }
      } else {
        // Insert new color
        // Generate a random integer ID on the client side
        const generatedId = Math.floor(Math.random() * 1000000000);
        
        const result = await apiClient.snowflakeExecuteQuery<unknown>(
          'insert_favorite_color',
          {
            id: generatedId,
            name: formData.name,
            color: formData.color,
          }
        );
        if (result.success && result.data) {
          // Capture the returned ID from the insert operation
          const firstRow = result.data.rows?.[0];
          const insertedId = firstRow ? (firstRow as any).ID : null;
          if (insertedId) {
            console.log('Inserted favorite color with ID:', insertedId);
            // Add the new color to state directly instead of reloading all colors
            const newColor: FavoriteColor = {
              id: parseInt(insertedId, 10),
              name: formData.name,
              color: formData.color,
            };
            setColors([...colors, newColor]);
          } else {
            // Fallback to reloading if ID not returned
            await loadColors();
          }
          handleCloseDialog();
        } else {
          setError(result.error || 'Failed to add color');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDeleteDialog = (color: FavoriteColor) => {
    setDeletingColor(color);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setDeletingColor(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingColor) return;

    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.snowflakeExecuteQuery('delete_favorite_color', { id: deletingColor.id });
      if (result.success) {
        await loadColors();
        handleCloseDeleteDialog();
      } else {
        setError(result.error || 'Failed to delete color');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  // No capability state
  if (!hasSnowflakeCapability) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Favorite Color Tracker
        </Typography>
        <Alert severity="warning" sx={{ mt: 2 }}>
          <Typography variant="h6" gutterBottom>
            Snowflake Capability Required
          </Typography>
          <Typography>
            This Favorite Color Tracker requires the <strong>Snowflake</strong> capability to be enabled for this Micro App.
            Please contact your administrator to enable this capability.
          </Typography>
        </Alert>
      </Box>
    );
  }

  // Main app with capability enabled
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Favorite Color Tracker
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          disabled={loading}
        >
          Add Color
        </Button>
      </Box>

      {error && error === 'TABLE_NOT_FOUND' ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Database Table Not Found
          </Typography>
          <Typography paragraph>
            The <code>favorite_color</code> table does not exist in your Snowflake database. 
            Please sign in to Snowflake, select your micro app '_dev' schema, and manually create the table with the following statement:
          </Typography>
          <Box
            component="pre"
            sx={{
              p: 2,
              bgcolor: 'rgba(0, 0, 0, 0.05)',
              borderRadius: 1,
              overflow: 'auto',
              fontSize: '0.875rem',
              fontFamily: 'monospace',
            }}
          >
{`CREATE HYBRID TABLE IF NOT EXISTS ${executionContext?.env === 'staging' ? 'STG_ZI_CHAT' : 'PRD_ZI_CHAT'}.MICROAPP_${executionContext?.microAppId}${executionContext?.isDevMode ? '_DEV' : ''}.favorite_color (
  id INTEGER NOT NULL PRIMARY KEY,
  name VARCHAR,
  color VARCHAR
);
`}
          </Box>
        </Alert>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      ) : null}

      {loading && colors.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : colors.length === 0 ? (
        <Alert severity="info">
          No favorite colors yet. Click "Add Color" to create your first entry!
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {colors.map((color) => (
            <Grid item xs={12} sm={6} md={4} key={color.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: 1,
                        backgroundColor: color.color,
                        border: '1px solid #ddd',
                      }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" component="div">
                        {color.name}
                      </Typography>
                      <Chip label={color.color} size="small" />
                    </Box>
                  </Box>
                </CardContent>
                <CardActions>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleOpenDialog(color)}
                    disabled={loading}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleOpenDeleteDialog(color)}
                    disabled={loading}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingColor ? 'Edit Favorite Color' : 'Add Favorite Color'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="Name"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Ocean Blue, Sunset Orange"
              autoFocus
            />
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Color
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  style={{
                    width: 80,
                    height: 40,
                    border: '1px solid #ddd',
                    borderRadius: 4,
                    cursor: 'pointer',
                  }}
                />
                <TextField
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  size="small"
                  sx={{ flex: 1 }}
                />
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={loading || !formData.name.trim()}
          >
            {loading ? <CircularProgress size={24} /> : editingColor ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Favorite Color</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{deletingColor?.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

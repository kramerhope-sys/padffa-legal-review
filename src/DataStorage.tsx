import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { MicroAppCapabilities, useMicroAppContext } from '@zoominfo-chat/micro-app-core';
import {
  Box,
  Typography,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Paper,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  IconButton,
  Snackbar,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack
} from '@mui/material';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as UncheckedIcon,
} from '@mui/icons-material';

// TypeScript Interfaces
interface Category {
  id: string;
  name: string;
  color: string;
}

interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  createdAt: string;
  categories: string[];
}

// Categories Manager Component
function CategoriesManager() {
  const { apiClient } = useMicroAppContext();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', color: '#1976d2' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  // Load categories
  const loadCategories = async () => {
    setLoading(true);
    try {
      const result = await apiClient.dataStoreExecuteQuery<Category[]>(
        'get_category_data'
      );
      if (result.success) {
        setCategories(result.data || []);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
      setSnackbar({ open: true, message: 'Failed to load categories' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({ name: category.name, color: category.color });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', color: '#1976d2' });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCategory(null);
    setFormData({ name: '', color: '#1976d2' });
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setSnackbar({ open: true, message: 'Category name is required' });
      return;
    }

    try {
      if (editingCategory) {
        // Update existing category
        const result = await apiClient.dataStoreExecuteQuery<Category[]>(
          'update_category_data',
          {
            id: editingCategory.id,
            name: formData.name,
            color: formData.color,
          }
        );
        if (result.success) {
          setSnackbar({ open: true, message: 'Category updated successfully' });
        }
      } else {
        // Create new category
        const id = `cat-${Date.now()}`;
        const result = await apiClient.dataStoreExecuteQuery<Category[]>(
          'insert_category_data',
          {
            id: id,
            name: formData.name,
            color: formData.color,
          }
        );
        if (result.success) {
          setSnackbar({ open: true, message: 'Category created successfully' });
        }
      }
      handleCloseDialog();
      loadCategories();
    } catch (error) {
      console.error('Failed to save category:', error);
      setSnackbar({ open: true, message: 'Failed to save category' });
    }
  };

  const handleDeleteClick = (category: Category) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete) return;

    try {
      const result = await apiClient.dataStoreExecuteQuery(
        'delete_category_data',
        { id: categoryToDelete.id }
      );
      if (result.success) {
        // Close dialog first
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
        
        // Then reload data
        await loadCategories();
        setSnackbar({ open: true, message: 'Category deleted successfully' });
      } else {
        setSnackbar({ open: true, message: 'Failed to delete category' });
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
      }
    } catch (error) {
      console.error('Failed to delete category:', error);
      setSnackbar({ open: true, message: 'Failed to delete category' });
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Manage Categories</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Category
        </Button>
      </Box>

      {loading ? (
        <CircularProgress />
      ) : categories.length === 0 ? (
        <Alert severity="info">No categories yet. Create your first category to get started!</Alert>
      ) : (
        <Grid container spacing={2}>
          {categories.map((category) => (
            <Grid item xs={12} sm={6} md={4} key={category.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={category.name}
                      sx={{ backgroundColor: category.color, color: '#fff', fontWeight: 'bold' }}
                    />
                  </Box>
                </CardContent>
                <CardActions>
                  <IconButton size="small" onClick={() => handleOpenDialog(category)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDeleteClick(category)}>
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingCategory ? 'Edit Category' : 'Add Category'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Category Name"
            fullWidth
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Box>
            <Typography variant="body2" gutterBottom>
              Color
            </Typography>
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              style={{ width: '100px', height: '40px', cursor: 'pointer' }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {editingCategory ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Category</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the category "{categoryToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
      />
    </Box>
  );
}

// Todos Manager Component
function TodosManager() {
  const { apiClient } = useMicroAppContext();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<Todo | null>(null);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    dueDate: '',
    categories: [] as string[],
  });

  // Load categories and todos
  const loadData = async () => {
    setLoading(true);
    try {
      // Load categories
      const catResult = await apiClient.dataStoreExecuteQuery<Category[]>(
        'get_category_data'
      );
      if (catResult.success) {
        setCategories(catResult.data || []);
      }

      // Load todos with filter - determine which query to use
      let queryName: string;
      let params: any = {};

      // Determine query based on filter combinations
      if (priorityFilter !== 'all') {
        params.priority = priorityFilter;
        if (filter === 'active') {
          queryName = 'get_active_todos_by_priority';
        } else if (filter === 'completed') {
          queryName = 'get_completed_todos_by_priority';
        } else {
          queryName = 'get_todos_by_priority';
        }
      } else {
        if (filter === 'active') {
          queryName = 'get_active_todos';
        } else if (filter === 'completed') {
          queryName = 'get_completed_todos';
        } else {
          queryName = 'get_all_todos';
        }
      }

      const todoResult = await apiClient.dataStoreExecuteQuery<Todo[]>(
        queryName,
        params
      );
      if (todoResult.success) {
        setTodos(todoResult.data || []);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      setSnackbar({ open: true, message: 'Failed to load data' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filter, priorityFilter]);

  const handleOpenDialog = (todo?: Todo) => {
    if (todo) {
      setEditingTodo(todo);
      setFormData({
        title: todo.title,
        description: todo.description,
        priority: todo.priority,
        dueDate: todo.dueDate.split('T')[0],
        categories: todo.categories,
      });
    } else {
      setEditingTodo(null);
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: new Date().toISOString().split('T')[0],
        categories: [],
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingTodo(null);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      setSnackbar({ open: true, message: 'Title is required' });
      return;
    }

    try {
      const todoData = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        dueDate: new Date(formData.dueDate).toISOString(),
        categories: formData.categories,
        completed: editingTodo?.completed || false,
        createdAt: editingTodo?.createdAt || new Date().toISOString(),
      };

      if (editingTodo) {
        const result = await apiClient.updateUserData('todo', editingTodo.id, todoData);
        if (result.success) {
          setSnackbar({ open: true, message: 'Todo updated successfully' });
        }
      } else {
        const id = `todo-${Date.now()}`;
        const result = await apiClient.storeUserData('todo', id, todoData);
        if (result.success) {
          setSnackbar({ open: true, message: 'Todo created successfully' });
        }
      }
      handleCloseDialog();
      loadData();
    } catch (error) {
      console.error('Failed to save todo:', error);
      setSnackbar({ open: true, message: 'Failed to save todo' });
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    try {
      const result = await apiClient.updateUserData('todo', todo.id, {
        completed: !todo.completed,
      });
      if (result.success) {
        loadData();
      }
    } catch (error) {
      console.error('Failed to toggle todo:', error);
      setSnackbar({ open: true, message: 'Failed to update todo' });
    }
  };

  const handleDeleteClick = (todo: Todo) => {
    setTodoToDelete(todo);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!todoToDelete) return;

    try {
      const result = await apiClient.deleteUserData('todo', todoToDelete.id);
      if (result.success) {
        setSnackbar({ open: true, message: 'Todo deleted successfully' });
        loadData();
      }
    } catch (error) {
      console.error('Failed to delete todo:', error);
      setSnackbar({ open: true, message: 'Failed to delete todo' });
    } finally {
      setDeleteDialogOpen(false);
      setTodoToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setTodoToDelete(null);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const isOverdue = (dueDate: string, completed: boolean) => {
    return !completed && new Date(dueDate) < new Date();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Manage Todos</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Add Todo
        </Button>
      </Box>

      {/* Filters */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select value={filter} label="Status" onChange={(e) => setFilter(e.target.value as any)}>
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Priority</InputLabel>
          <Select value={priorityFilter} label="Priority" onChange={(e) => setPriorityFilter(e.target.value)}>
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="low">Low</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      {loading ? (
        <CircularProgress />
      ) : todos.length === 0 ? (
        <Alert severity="info">No todos found. Create your first todo to get started!</Alert>
      ) : (
        <Grid container spacing={2}>
          {todos.map((todo) => {
            const categoryObjs = categories.filter((c) => todo.categories.includes(c.id));
            const overdue = isOverdue(todo.dueDate, todo.completed);
            
            return (
              <Grid item xs={12} key={todo.id}>
                <Card sx={{ opacity: todo.completed ? 0.6 : 1, border: overdue ? '2px solid red' : 'none' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                      <IconButton size="small" onClick={() => handleToggleComplete(todo)}>
                        {todo.completed ? <CheckCircleIcon color="success" /> : <UncheckedIcon />}
                      </IconButton>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
                          {todo.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {todo.description}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                          <Chip label={todo.priority} color={getPriorityColor(todo.priority) as any} size="small" />
                          <Chip label={`Due: ${new Date(todo.dueDate).toLocaleDateString()}`} size="small" variant="outlined" />
                          {overdue && <Chip label="OVERDUE" color="error" size="small" />}
                        </Stack>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {categoryObjs.map((cat) => (
                            <Chip
                              key={cat.id}
                              label={cat.name}
                              size="small"
                              sx={{ backgroundColor: cat.color, color: '#fff', mb: 0.5 }}
                            />
                          ))}
                        </Stack>
                      </Box>
                      <Box>
                        <IconButton size="small" onClick={() => handleOpenDialog(todo)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDeleteClick(todo)}>
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingTodo ? 'Edit Todo' : 'Add Todo'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            fullWidth
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Priority</InputLabel>
            <Select
              value={formData.priority}
              label="Priority"
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </Select>
          </FormControl>
          <TextField
            margin="dense"
            label="Due Date"
            type="date"
            fullWidth
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth>
            <InputLabel>Categories</InputLabel>
            <Select
              multiple
              value={formData.categories}
              label="Categories"
              onChange={(e) => setFormData({ ...formData, categories: e.target.value as string[] })}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => {
                    const cat = categories.find((c) => c.id === value);
                    return cat ? (
                      <Chip key={value} label={cat.name} size="small" sx={{ backgroundColor: cat.color, color: '#fff' }} />
                    ) : null;
                  })}
                </Box>
              )}
            >
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {editingTodo ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Todo</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{todoToDelete?.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
      />
    </Box>
  );
}

// Debug Tab Component
function DebugTab() {
  const { apiClient } = useMicroAppContext();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [todoId, setTodoId] = useState('');
  const [singleTodoLoading, setSingleTodoLoading] = useState(false);
  const [singleTodoData, setSingleTodoData] = useState<any>(null);
  const [singleTodoError, setSingleTodoError] = useState<string | null>(null);

  const loadUserData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.listUserData('todo');
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || 'Failed to load user data');
      }
    } catch (err) {
      console.error('Failed to load user data:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const loadTodoById = async () => {
    if (!todoId.trim()) {
      setSingleTodoError('Please enter a todo ID');
      return;
    }

    setSingleTodoLoading(true);
    setSingleTodoError(null);
    setSingleTodoData(null);
    try {
      const result = await apiClient.getUserData('todo', todoId.trim());
      if (result.success) {
        setSingleTodoData(result.data);
      } else {
        setSingleTodoError(result.error || 'Failed to load todo');
      }
    } catch (err) {
      console.error('Failed to load todo by ID:', err);
      setSingleTodoError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setSingleTodoLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  return (
    <Box>
      {/* Get Todo by ID Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom>Get Todo by ID</Typography>
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            label="Todo ID"
            placeholder="e.g., todo-1234567890"
            value={todoId}
            onChange={(e) => setTodoId(e.target.value)}
            size="small"
            sx={{ flex: 1 }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                loadTodoById();
              }
            }}
          />
          <Button 
            variant="contained" 
            onClick={loadTodoById}
            disabled={singleTodoLoading}
          >
            {singleTodoLoading ? <CircularProgress size={24} /> : 'Fetch'}
          </Button>
        </Box>

        {singleTodoError && (
          <Alert severity="error" sx={{ mb: 2 }}>{singleTodoError}</Alert>
        )}

        {singleTodoData && (
          <Paper sx={{ p: 2, bgcolor: '#f5f5f5', overflow: 'auto' }}>
            <Typography variant="subtitle2" gutterBottom>
              Payload:
            </Typography>
            <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '12px' }}>
              {JSON.stringify(singleTodoData, null, 2)}
            </pre>
          </Paper>
        )}
      </Box>

      {/* All ToDos Section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">All ToDos</Typography>
        <Button variant="contained" onClick={loadUserData}>
          Refresh
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Paper sx={{ p: 2, bgcolor: '#f5f5f5', overflow: 'auto' }}>
          <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '12px' }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </Paper>
      )}
    </Box>
  );
}

// Analysis Dashboard Component
function AnalysisDashboard() {
  const { apiClient } = useMicroAppContext();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    incomplete: 0,
    overdue: 0,
    completionRate: 0,
  });
  const [priorityStats, setPriorityStats] = useState<any[]>([]);
  const [categoryStats, setCategoryStats] = useState<any[]>([]);
  const [recentTodos, setRecentTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      // Load categories first
      const catResult = await apiClient.dataStoreExecuteQuery<Category[]>(
        'get_category_data'
      );
      if (catResult.success) {
        setCategories(catResult.data || []);
      }

      // 1. COUNT - Total todos
      const totalResult = await apiClient.dataStoreExecuteQuery<Array<{ count: string | number }>>(
        'count_total_todos'
      );

      // 2. COUNT with filter - Completed todos
      const completedResult = await apiClient.dataStoreExecuteQuery<Array<{ count: string | number }>>(
        'count_completed_todos'
      );

      // 3. COUNT - Incomplete todos
      const incompleteResult = await apiClient.dataStoreExecuteQuery<Array<{ count: string | number }>>(
        'count_incomplete_todos'
      );

      // 4. COUNT with date filter - Overdue todos
      const now = new Date().toISOString();
      const overdueResult = await apiClient.dataStoreExecuteQuery<Array<{ count: string | number }>>(
        'count_overdue_todos',
        { now }
      );

      // Handle both string and number types from COUNT queries, and check array length
      const total = totalResult.success && totalResult.data && totalResult.data.length > 0 
        ? Number(totalResult.data[0].count) 
        : 0;
      const completed = completedResult.success && completedResult.data && completedResult.data.length > 0 
        ? Number(completedResult.data[0].count) 
        : 0;
      const incomplete = incompleteResult.success && incompleteResult.data && incompleteResult.data.length > 0 
        ? Number(incompleteResult.data[0].count) 
        : 0;
      const overdue = overdueResult.success && overdueResult.data && overdueResult.data.length > 0 
        ? Number(overdueResult.data[0].count) 
        : 0;
      
      setStats({
        total,
        completed,
        incomplete,
        overdue,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      });

      // 5. GROUP BY - Priority distribution
      const priorityResult = await apiClient.dataStoreExecuteQuery<Array<{
        priority: string;
        completed: boolean;
        count: string | number;
      }>>(
        'get_priority_distribution'
      );
      if (priorityResult.success && priorityResult.data) {
        // Transform to match expected format, handling string or number count
        const formattedStats = priorityResult.data.map((stat: {
          priority: string;
          completed: boolean;
          count: string | number;
        }) => ({
          priority: stat.priority,
          completed: stat.completed,
          _count: { id: Number(stat.count) }
        }));
        setPriorityStats(formattedStats);
      }

      // 6. FIND MANY with complex filtering - Recent todos (last 5 created)
      const recentResult = await apiClient.dataStoreExecuteQuery<Todo[]>(
        'get_recent_todos'
      );
      if (recentResult.success) {
        setRecentTodos(recentResult.data || []);
      }

      // 7. Analyze todos by category (manual aggregation)
      const allTodosResult = await apiClient.dataStoreExecuteQuery<Todo[]>(
        'get_all_todos_for_category_stats'
      );
      if (allTodosResult.success) {
        const allTodos = allTodosResult.data || [];
        const catStats: any = {};
        
        allTodos.forEach((todo: any) => {
          const categories = Array.isArray(todo.categories) ? todo.categories : [];
          categories.forEach((catId: string) => {
            if (!catStats[catId]) {
              catStats[catId] = { total: 0, completed: 0 };
            }
            catStats[catId].total++;
            if (todo.completed) catStats[catId].completed++;
          });
        });

        const catStatsArray = Object.keys(catStats).map((catId) => ({
          categoryId: catId,
          ...catStats[catId],
        }));
        setCategoryStats(catStatsArray);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const getCategoryName = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.name : catId;
  };

  const getCategoryColor = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.color : '#999';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Analytics Dashboard
      </Typography>

      {/* Overall Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Todos
              </Typography>
              <Typography variant="h3">{stats.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Completed
              </Typography>
              <Typography variant="h3" color="success.main">
                {stats.completed}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Incomplete
              </Typography>
              <Typography variant="h3" color="warning.main">
                {stats.incomplete}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Overdue
              </Typography>
              <Typography variant="h3" color="error.main">
                {stats.overdue}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Completion Rate */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Completion Rate
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                flex: 1,
                height: 30,
                bgcolor: 'grey.200',
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  height: '100%',
                  width: `${stats.completionRate}%`,
                  bgcolor: 'success.main',
                  transition: 'width 0.3s',
                }}
              />
            </Box>
            <Typography variant="h5" fontWeight="bold">
              {stats.completionRate}%
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Priority Distribution (GROUP BY) */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Priority Distribution
          </Typography>
          <Grid container spacing={2}>
            {['high', 'medium', 'low'].map((priority) => {
              const incomplete = priorityStats.find(
                (s) => s.priority === priority && !s.completed
              )?._count?.id || 0;
              const completed = priorityStats.find(
                (s) => s.priority === priority && s.completed
              )?._count?.id || 0;
              const total = incomplete + completed;

              return (
                <Grid item xs={12} sm={4} key={priority}>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Chip
                      label={priority.toUpperCase()}
                      color={
                        priority === 'high'
                          ? 'error'
                          : priority === 'medium'
                          ? 'warning'
                          : 'success'
                      }
                      size="small"
                      sx={{ mb: 1 }}
                    />
                    <Typography variant="h4">{total}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {completed} completed, {incomplete} incomplete
                    </Typography>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </CardContent>
      </Card>

      {/* Category Distribution */}
      {categoryStats.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Todos by Category
            </Typography>
            <Grid container spacing={2}>
              {categoryStats.map((stat) => (
                <Grid item xs={12} sm={6} md={4} key={stat.categoryId}>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Chip
                      label={getCategoryName(stat.categoryId)}
                      size="small"
                      sx={{
                        backgroundColor: getCategoryColor(stat.categoryId),
                        color: '#fff',
                        mb: 1,
                      }}
                    />
                    <Typography variant="h4">{stat.total}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.completed} completed
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Recent Todos (FIND MANY with orderBy and take) */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recently Created Todos
          </Typography>
          {recentTodos.length === 0 ? (
            <Typography color="text.secondary">No todos yet</Typography>
          ) : (
            <Stack spacing={1}>
              {recentTodos.map((todo) => (
                <Box
                  key={todo.id}
                  sx={{
                    p: 2,
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  {todo.completed ? (
                    <CheckCircleIcon color="success" fontSize="small" />
                  ) : (
                    <UncheckedIcon fontSize="small" />
                  )}
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      sx={{ textDecoration: todo.completed ? 'line-through' : 'none' }}
                    >
                      {todo.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Created: {new Date(todo.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                  <Chip
                    label={todo.priority}
                    size="small"
                    color={
                      todo.priority === 'high'
                        ? 'error'
                        : todo.priority === 'medium'
                        ? 'warning'
                        : 'success'
                    }
                  />
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export function DataStorage() {
  const { hasCapability } = useMicroAppContext();
  const hasDataStorageCapability = hasCapability(MicroAppCapabilities.DataStorage);
  const navigate = useNavigate();
  const location = useLocation();

  // No capability state
  if (!hasDataStorageCapability) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Data Storage - Todo App
        </Typography>
        <Alert severity="warning" sx={{ mt: 2 }}>
          <Typography variant="h6" gutterBottom>
            DataStorage Capability Required
          </Typography>
          <Typography>
            This Todo App requires the <strong>DataStorage</strong> capability to be enabled for this Micro App.
            Please contact your administrator to enable this capability.
          </Typography>
        </Alert>
      </Box>
    );
  }

  // Define nested routes for data storage tabs
  const dataStorageTabs = [
    { path: 'todos', label: 'Todos' },
    { path: 'categories', label: 'Categories' },
    { path: 'analysis', label: 'Analysis' },
    { path: 'debug', label: 'Debug' },
  ];

  // Redirect to /data-storage/todos if at /data-storage root
  useEffect(() => {
    if (location.pathname === '/data-storage' || location.pathname === '/data-storage/') {
      navigate('/data-storage/todos', { replace: true });
    }
  }, [location.pathname, navigate]);

  // Determine current tab based on location
  const getCurrentTab = () => {
    const path = location.pathname.split('/').pop() || 'todos';
    const index = dataStorageTabs.findIndex(tab => tab.path === path);
    return index !== -1 ? index : 0;
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    const tab = dataStorageTabs[newValue];
    navigate(`/data-storage/${tab.path}`);
  };

  // Main app with capability enabled
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Todo App
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Manage your tasks with categories, priorities, and due dates
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <Tabs
          value={getCurrentTab()}
          onChange={handleTabChange}
          aria-label="todo app tabs"
        >
          {dataStorageTabs.map((tab, index) => (
            <Tab 
              key={tab.path} 
              label={tab.label}
              id={`data-storage-tab-${index}`}
              aria-controls={`data-storage-tabpanel-${index}`}
            />
          ))}
        </Tabs>
      </Paper>

      <Box sx={{ py: 3 }}>
        <Routes>
          <Route path="todos" element={<TodosManager />} />
          <Route path="categories" element={<CategoriesManager />} />
          <Route path="analysis" element={<AnalysisDashboard />} />
          <Route path="debug" element={<DebugTab />} />
        </Routes>
      </Box>
    </Box>
  );
}

# ZoomInfo Brand Guidelines

## Overview
This document outlines the official brand guidelines for ZoomInfo, including color palette, typography, logo usage, spacing principles, and UI guidelines for consistent brand representation across all digital and print materials.

---

## Color Palette

### Primary Colors
- **Primary Navy**: `#202B52`
  - Usage: Headers, dark panels, primary navigation
  - RGB: 32, 43, 82
  
- **ZoomInfo Red**: `#EA1B15`
  - Usage: Accent color, highlights, CTAs, logo elements
  - RGB: 234, 27, 21

### Secondary Colors
- **Bright Blue**: `#0961FB`
  - Usage: Statistics, key metrics, data visualization
  - RGB: 9, 97, 251

- **Success Green**: `#038C73`
  - Usage: Checkmarks, positive indicators, success states
  - RGB: 3, 140, 115

- **Error Red**: `#DC3545`
  - Usage: Error states, negative indicators, warnings
  - RGB: 220, 53, 69

### Neutral Colors
- **White**: `#FFFFFF`
  - Usage: Backgrounds, text on dark backgrounds, content areas
  - RGB: 255, 255, 255

- **Light Gray**: `#F8F9FF`
  - Usage: Light backgrounds, secondary content areas
  - RGB: 248, 249, 255

- **Medium Gray**: `#3F486B`
  - Usage: Secondary text, descriptions, subtle elements
  - RGB: 63, 72, 107

- **Dark Gray**: `#010D39`
  - Usage: Primary text, dark heading text, body content
  - RGB: 1, 13, 57

### Color Usage Guidelines
- Do NOT use off-brand colors like yellow, purple, or orange
- Maintain proper contrast ratios for accessibility
- Use ZoomInfo Red sparingly for maximum impact
- Primary Navy should be the dominant dark color in layouts

---

## Typography

### Primary Font Family
**Figtree** - Used for all digital and print materials

#### Font Weights Available
- Light (300)
- Regular (400)
- Medium (500)
- Semi-Bold (600)
- Bold (700)
- Extra Bold (800)
- Black (900)

#### Google Fonts Implementation
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,300..900;1,300..900&display=swap" rel="stylesheet">
```

#### CSS Implementation
```css
font-family: 'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

### Typography Scale
- **H1**: 2.5rem (40px) - Bold (700)
- **H2**: 2rem (32px) - Semi-Bold (600)
- **H3**: 1.5rem (24px) - Semi-Bold (600)
- **H4**: 1.25rem (20px) - Medium (500)
- **Body Large**: 1.125rem (18px) - Regular (400)
- **Body**: 1rem (16px) - Regular (400)
- **Body Small**: 0.875rem (14px) - Regular (400)
- **Caption**: 0.75rem (12px) - Regular (400)

### Typography Guidelines
- Use bold white headings on dark backgrounds
- Use white font on any colored or dark backgrounds
- Maintain proper line height (1.5 for body text, 1.2 for headings)
- Ensure sufficient contrast ratios for accessibility

---

## Logo Usage

### Official Logo
- **Standard Logo**: https://cdn.brandfolder.io/G085ERAN/at/x44t95pvt98rr46x4j7v333c/ZI_logo_light.svg
- **Dimensions**: 236x64 pixels (standard)

### Logo Placement Guidelines
- **Reports**: Upper right or left corner
- **Presentations/Slides**: Footer area
- **Web Pages**: Header navigation area
- **Documents**: Letterhead position (top)

### Logo Usage Rules
- Maintain minimum clear space equal to the logo height
- Do not modify, stretch, or alter the logo proportions
- Use on backgrounds that provide sufficient contrast
- Do not place logo on busy or textured backgrounds

### Logo Variations
- Use light version on dark backgrounds
- Use dark version on light backgrounds
- Maintain brand consistency across all applications

---

## Layout & Spacing

### Grid System
- **Container Max Width**: 1200px
- **Gutter Width**: 24px
- **Breakpoints**:
  - Mobile: 320px - 767px
  - Tablet: 768px - 1023px
  - Desktop: 1024px+

### Spacing Scale
- **XS**: 4px
- **SM**: 8px
- **MD**: 16px
- **LG**: 24px
- **XL**: 32px
- **2XL**: 48px
- **3XL**: 64px
- **4XL**: 80px

### Layout Principles
#### Split Layout Pattern
- **Dark Panel**: 40% width, Primary Navy background
- **Content Area**: 60% width, White/Light Gray background
- **Purpose**: Creates visual hierarchy and brand recognition

#### White Space Guidelines
- Maintain generous white space throughout designs
- Apply consistent margins between elements
- Use `padding-bottom: 80px` for artifact content endings
- Avoid cluttered layouts - embrace minimalism

### CSS Page Structure
```css
.page {
  /* For A4 aspect ratio content */
  width: 210mm;
  min-height: 297mm;
  padding: 20mm;
  margin: 0 auto;
}

.slide {
  /* For 16:9 aspect ratio slides */
  width: 100%;
  aspect-ratio: 16/9;
  padding: 2rem;
}
```

---

## UI Components

### Cards & Panels
```css
.card {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  padding: 24px;
}

.dark-panel {
  background: #202B52;
  color: #FFFFFF;
  padding: 24px;
}
```

### Buttons
#### Primary Button
```css
.btn-primary {
  background: #EA1B15;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 12px 24px;
  font-weight: 600;
}
```

#### Secondary Button
```css
.btn-secondary {
  background: transparent;
  color: #202B52;
  border: 2px solid #202B52;
  border-radius: 6px;
  padding: 12px 24px;
  font-weight: 600;
}
```

### Form Elements
```css
.form-input {
  border: 2px solid #E5E7EB;
  border-radius: 6px;
  padding: 12px 16px;
  font-family: 'Figtree', sans-serif;
  transition: border-color 0.2s;
}

.form-input:focus {
  border-color: #0961FB;
  outline: none;
}
```

---

## Visual Elements

### Gradients
#### Hero Section Gradient
```css
background: linear-gradient(135deg, #202B52 0%, #EA1B15 100%);
```

#### Subtle Accent Gradient
```css
background: linear-gradient(90deg, #202B52 0%, #0961FB 100%);
```

### Shadows & Effects
- **Card Shadow**: `box-shadow: 0 2px 8px rgba(0,0,0,0.1)`
- **Hover Shadow**: `box-shadow: 0 4px 16px rgba(0,0,0,0.15)`
- **Focus Ring**: `box-shadow: 0 0 0 3px rgba(9, 97, 251, 0.2)`

### Icons
- Use professional icon libraries (Font Awesome, Material Icons, Heroicons)
- Maintain consistent sizing and alignment
- Use solid icons for primary actions, outline for secondary
- **Never use emojis** - always use professional icons

---

## Print Guidelines

### CSS Print Optimization
```css
@media print {
  * {
    -webkit-print-color-adjust: exact !important;
    color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  
  .page {
    page-break-after: always;
  }
  
  .no-print {
    display: none !important;
  }
}
```

### Page Breaks
- Use `page-break-before: always` for new sections
- Apply `page-break-inside: avoid` for tables and important content blocks
- Ensure proper margins for binding: `margin: 1in 0.75in`

---

## Accessibility Guidelines

### Color Contrast
- **Normal Text**: Minimum 4.5:1 ratio
- **Large Text**: Minimum 3:1 ratio
- **UI Components**: Minimum 3:1 ratio

### Semantic HTML
- Use proper heading hierarchy (H1 → H6)
- Include alt attributes for images
- Use semantic elements (`<nav>`, `<main>`, `<section>`, `<article>`)
- Ensure keyboard navigation support

### ARIA Labels
```html
<button aria-label="Close dialog">×</button>
<img src="chart.png" alt="Sales performance chart showing 25% increase">
<input aria-describedby="email-help" type="email">
```

---

## Implementation Checklist

### Before Publishing
- [ ] All colors match brand palette
- [ ] Figtree font is properly loaded
- [ ] Logo is placed appropriately
- [ ] Proper spacing is maintained
- [ ] No emojis are used
- [ ] Contrast ratios meet accessibility standards
- [ ] Print styles are optimized
- [ ] Responsive design is implemented
- [ ] Professional icons are used throughout

### Quality Assurance
- [ ] Test on multiple screen sizes
- [ ] Verify print output
- [ ] Check color accuracy on different displays
- [ ] Validate HTML/CSS
- [ ] Test keyboard navigation
- [ ] Review with screen reader

---

## Resources & Assets

### Design Assets
- Logo files: [Brand Portal](https://brandfolder.com/zoominfo)
- Icon library: Font Awesome, Heroicons, or Material Icons
- Font files: Google Fonts (Figtree)

### Tools
- Color contrast checker: WebAIM Contrast Checker
- Accessibility testing: WAVE, axe DevTools
- Design systems: Figma, Sketch templates

---

## Theme System

### Available Themes

ZoomInfo micro apps support three distinct themes that maintain brand consistency while offering different visual experiences:

#### 1. Light Theme (Default)
- **Primary Color**: Primary Navy (#202B52)
- **Accent Color**: ZoomInfo Red (#EA1B15)
- **Background**: White (#FFFFFF)
- **Secondary Background**: Light Gray (#F8F9FF)
- **Text Primary**: Dark Gray (#010D39)
- **Text Secondary**: Medium Gray (#3F486B)
- **Best For**: Standard daytime use, clean professional look

#### 2. Dark Theme
- **Primary Color**: Bright Blue (#0961FB)
- **Accent Color**: ZoomInfo Red (#EA1B15)
- **Background**: Dark Navy (#0A0E1A)
- **Secondary Background**: #1A1F2E
- **Text Primary**: White (#FFFFFF)
- **Text Secondary**: #B8C5D6
- **Best For**: Low-light environments, reduced eye strain

#### 3. Ocean Blue Theme
- **Primary Color**: Bright Blue (#0961FB)
- **Accent Color**: ZoomInfo Red (#EA1B15)
- **Background**: Light Blue (#F0F5FF)
- **Secondary Background**: #E3EDFF
- **Text Primary**: Dark Gray (#010D39)
- **Text Secondary**: #4A5570
- **Best For**: Fresh, modern appearance with blue emphasis

### Theme Implementation Requirements

#### Material-UI Theme Configuration

```typescript
import { createTheme } from '@mui/material/styles';

// Light Theme
export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#202B52',
      light: '#3F486B',
      dark: '#010D39',
    },
    secondary: {
      main: '#EA1B15',
      light: '#FF4842',
      dark: '#C41410',
    },
    info: {
      main: '#0961FB',
      light: '#4A8AFF',
      dark: '#0647C4',
    },
    success: {
      main: '#038C73',
      light: '#05B895',
      dark: '#026B59',
    },
    error: {
      main: '#DC3545',
      light: '#E55D6A',
      dark: '#B02A37',
    },
    background: {
      default: '#FFFFFF',
      paper: '#F8F9FF',
    },
    text: {
      primary: '#010D39',
      secondary: '#3F486B',
    },
  },
  typography: {
    fontFamily: "'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
});

// Dark Theme
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#0961FB',
      light: '#4A8AFF',
      dark: '#0647C4',
    },
    secondary: {
      main: '#EA1B15',
      light: '#FF4842',
      dark: '#C41410',
    },
    info: {
      main: '#0961FB',
      light: '#4A8AFF',
      dark: '#0647C4',
    },
    success: {
      main: '#038C73',
      light: '#05B895',
      dark: '#026B59',
    },
    error: {
      main: '#DC3545',
      light: '#E55D6A',
      dark: '#B02A37',
    },
    background: {
      default: '#0A0E1A',
      paper: '#1A1F2E',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#B8C5D6',
    },
  },
  typography: {
    fontFamily: "'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
});

// Ocean Blue Theme
export const blueTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0961FB',
      light: '#4A8AFF',
      dark: '#0647C4',
    },
    secondary: {
      main: '#EA1B15',
      light: '#FF4842',
      dark: '#C41410',
    },
    info: {
      main: '#0961FB',
      light: '#4A8AFF',
      dark: '#0647C4',
    },
    success: {
      main: '#038C73',
      light: '#05B895',
      dark: '#026B59',
    },
    error: {
      main: '#DC3545',
      light: '#E55D6A',
      dark: '#B02A37',
    },
    background: {
      default: '#F0F5FF',
      paper: '#E3EDFF',
    },
    text: {
      primary: '#010D39',
      secondary: '#4A5570',
    },
  },
  typography: {
    fontFamily: "'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
});
```

#### Theme Context Provider

```typescript
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { lightTheme, darkTheme, blueTheme } from './theme';

export type ThemeName = 'light' | 'dark' | 'blue';

interface ThemeContextType {
  currentTheme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(() => {
    const saved = localStorage.getItem('appTheme');
    return (saved as ThemeName) || 'light';
  });

  useEffect(() => {
    localStorage.setItem('appTheme', currentTheme);
  }, [currentTheme]);

  const themes = {
    light: lightTheme,
    dark: darkTheme,
    blue: blueTheme,
  };

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme: setCurrentTheme }}>
      <MuiThemeProvider theme={themes[currentTheme]}>
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
```

#### Theme Switcher Component

```typescript
import React, { useState } from 'react';
import { IconButton, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import { Palette, LightMode, DarkMode, WaterDrop } from '@mui/icons-material';
import { useThemeContext } from './ThemeContext';

export const ThemeSwitcher: React.FC = () => {
  const { currentTheme, setTheme } = useThemeContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleThemeSelect = (theme: 'light' | 'dark' | 'blue') => {
    setTheme(theme);
    handleClose();
  };

  const themeOptions = [
    { value: 'light', label: 'Light', icon: <LightMode />, description: 'Clean & professional' },
    { value: 'dark', label: 'Dark', icon: <DarkMode />, description: 'Reduced eye strain' },
    { value: 'blue', label: 'Ocean Blue', icon: <WaterDrop />, description: 'Fresh & modern' },
  ];

  return (
    <>
      <IconButton onClick={handleClick} color="inherit" aria-label="Change theme">
        <Palette />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
        {themeOptions.map((option) => (
          <MenuItem
            key={option.value}
            onClick={() => handleThemeSelect(option.value as 'light' | 'dark' | 'blue')}
            selected={currentTheme === option.value}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText primary={option.label} secondary={option.description} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
```

### Theme Transitions

All themes should include smooth transitions:

```css
* {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}
```

### Component Theming Examples

#### Cards in Different Themes

```typescript
import { Card, CardContent, Typography } from '@mui/material';

// Card automatically adapts to theme
export const ThemedCard = () => (
  <Card>
    <CardContent>
      <Typography variant="h6" color="text.primary">
        Title
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Content automatically adapts to current theme
      </Typography>
    </CardContent>
  </Card>
);
```

#### Buttons in Different Themes

```typescript
import { Button } from '@mui/material';

export const ThemedButtons = () => (
  <>
    <Button variant="contained" color="primary">
      Primary Action
    </Button>
    <Button variant="contained" color="secondary">
      Secondary Action
    </Button>
    <Button variant="outlined" color="primary">
      Outlined Button
    </Button>
  </>
);
```

#### Data Visualization

```typescript
import { useTheme } from '@mui/material/styles';

export const ThemedChart = () => {
  const theme = useTheme();
  
  const chartOptions = {
    chart: {
      backgroundColor: theme.palette.background.paper,
    },
    title: {
      style: {
        color: theme.palette.text.primary,
      },
    },
    series: [{
      color: theme.palette.primary.main,
    }],
  };
  
  return <Chart options={chartOptions} />;
};
```

### Theme Requirements for Pages

Every page must:
1. Use Material-UI components that automatically respond to theme changes
2. Access theme colors via `theme.palette` instead of hardcoded values
3. Use semantic color names (primary, secondary, error, etc.) instead of specific hex codes
4. Test functionality in all three themes
5. Ensure readability and contrast in all themes

### Theme Testing Checklist

- [ ] All text is readable in all themes
- [ ] Interactive elements are clearly visible in all themes
- [ ] Charts and visualizations adapt colors appropriately
- [ ] Borders and dividers are visible in all themes
- [ ] Icons maintain proper contrast
- [ ] Focus states are visible in all themes
- [ ] Loading states are clear in all themes
- [ ] Error states are distinguishable in all themes

---

## Additional Component Formats

### Tables

```typescript
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';

export const ThemedTable = () => (
  <TableContainer component={Paper}>
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Header 1</TableCell>
          <TableCell>Header 2</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>Data 1</TableCell>
          <TableCell>Data 2</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </TableContainer>
);
```

### Dialogs & Modals

```typescript
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

export const ThemedDialog = ({ open, onClose }) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>Dialog Title</DialogTitle>
    <DialogContent>
      Content adapts to current theme automatically
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button onClick={onClose} variant="contained" color="primary">
        Confirm
      </Button>
    </DialogActions>
  </Dialog>
);
```

### Alerts & Notifications

```typescript
import { Alert, AlertTitle } from '@mui/material';

export const ThemedAlerts = () => (
  <>
    <Alert severity="success">
      <AlertTitle>Success</AlertTitle>
      Operation completed successfully
    </Alert>
    <Alert severity="error">
      <AlertTitle>Error</AlertTitle>
      An error occurred
    </Alert>
    <Alert severity="warning">
      <AlertTitle>Warning</AlertTitle>
      Please review this information
    </Alert>
    <Alert severity="info">
      <AlertTitle>Info</AlertTitle>
      Additional information available
    </Alert>
  </>
);
```

### Loading States

```typescript
import { CircularProgress, LinearProgress, Skeleton } from '@mui/material';

export const ThemedLoadingStates = () => (
  <>
    <CircularProgress color="primary" />
    <LinearProgress color="primary" />
    <Skeleton variant="rectangular" width={210} height={118} />
    <Skeleton variant="text" />
    <Skeleton variant="circular" width={40} height={40} />
  </>
);
```

### Navigation Components

```typescript
import { AppBar, Toolbar, Typography, Tabs, Tab } from '@mui/material';

export const ThemedNavigation = () => (
  <AppBar position="static">
    <Toolbar>
      <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
        Application Title
      </Typography>
      <Tabs value={0}>
        <Tab label="Tab 1" />
        <Tab label="Tab 2" />
        <Tab label="Tab 3" />
      </Tabs>
    </Toolbar>
  </AppBar>
);
```

### Data Grid

```typescript
import { DataGrid } from '@mui/x-data-grid';

const columns = [
  { field: 'id', headerName: 'ID', width: 90 },
  { field: 'name', headerName: 'Name', width: 150 },
  { field: 'value', headerName: 'Value', width: 150 },
];

export const ThemedDataGrid = ({ rows }) => (
  <DataGrid
    rows={rows}
    columns={columns}
    pageSize={5}
    checkboxSelection
    disableSelectionOnClick
  />
);
```

### Chips & Tags

```typescript
import { Chip, Stack } from '@mui/material';

export const ThemedChips = () => (
  <Stack direction="row" spacing={1}>
    <Chip label="Primary" color="primary" />
    <Chip label="Secondary" color="secondary" />
    <Chip label="Success" color="success" />
    <Chip label="Error" color="error" />
    <Chip label="Outlined" variant="outlined" />
  </Stack>
);
```

### Tooltips

```typescript
import { Tooltip, IconButton } from '@mui/material';
import { Info } from '@mui/icons-material';

export const ThemedTooltip = () => (
  <Tooltip title="Helpful information" arrow>
    <IconButton>
      <Info />
    </IconButton>
  </Tooltip>
);
```

### Breadcrumbs

```typescript
import { Breadcrumbs, Link, Typography } from '@mui/material';
import { NavigateNext } from '@mui/icons-material';

export const ThemedBreadcrumbs = () => (
  <Breadcrumbs separator={<NavigateNext fontSize="small" />}>
    <Link underline="hover" color="inherit" href="/">
      Home
    </Link>
    <Link underline="hover" color="inherit" href="/category">
      Category
    </Link>
    <Typography color="text.primary">Current Page</Typography>
  </Breadcrumbs>
);
```

---

## Chart Theming

### Recharts Configuration

```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useTheme } from '@mui/material/styles';

export const ThemedLineChart = ({ data }) => {
  const theme = useTheme();
  
  return (
    <LineChart width={600} height={300} data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
      <XAxis stroke={theme.palette.text.secondary} />
      <YAxis stroke={theme.palette.text.secondary} />
      <Tooltip 
        contentStyle={{
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
      />
      <Legend />
      <Line 
        type="monotone" 
        dataKey="value" 
        stroke={theme.palette.primary.main} 
        strokeWidth={2}
      />
    </LineChart>
  );
};
```

### Chart.js Configuration

```typescript
import { Chart } from 'react-chartjs-2';
import { useTheme } from '@mui/material/styles';

export const ThemedBarChart = ({ data }) => {
  const theme = useTheme();
  
  const options = {
    plugins: {
      legend: {
        labels: {
          color: theme.palette.text.primary,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: theme.palette.text.secondary,
        },
        grid: {
          color: theme.palette.divider,
        },
      },
      y: {
        ticks: {
          color: theme.palette.text.secondary,
        },
        grid: {
          color: theme.palette.divider,
        },
      },
    },
  };
  
  const chartData = {
    labels: data.labels,
    datasets: [{
      label: 'Dataset',
      data: data.values,
      backgroundColor: theme.palette.primary.main,
      borderColor: theme.palette.primary.dark,
    }],
  };
  
  return <Chart type="bar" data={chartData} options={options} />;
};
```

---

## Animation Standards

### Transition Timings
- **Fast**: 150ms - Hovers, small UI changes
- **Normal**: 300ms - Theme switches, page transitions
- **Slow**: 500ms - Large animations, loading states

### Easing Functions
```css
/* Standard easing */
transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);

/* Deceleration */
transition-timing-function: cubic-bezier(0, 0, 0.2, 1);

/* Acceleration */
transition-timing-function: cubic-bezier(0.4, 0, 1, 1);
```

### Animation Examples

```css
/* Fade in */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Slide up */
@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Scale in */
@keyframes scaleIn {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
```

---

## Responsive Design Formats

### Media Query Breakpoints

```css
/* Mobile First Approach */
/* Mobile: Default styles (320px+) */

/* Tablet */
@media (min-width: 768px) {
  /* Tablet styles */
}

/* Desktop */
@media (min-width: 1024px) {
  /* Desktop styles */
}

/* Large Desktop */
@media (min-width: 1440px) {
  /* Large desktop styles */
}
```

### Responsive Typography

```css
/* Mobile */
h1 { font-size: 1.75rem; } /* 28px */
h2 { font-size: 1.5rem; }  /* 24px */
h3 { font-size: 1.25rem; } /* 20px */
body { font-size: 0.875rem; } /* 14px */

/* Tablet */
@media (min-width: 768px) {
  h1 { font-size: 2rem; }    /* 32px */
  h2 { font-size: 1.75rem; } /* 28px */
  h3 { font-size: 1.5rem; }  /* 24px */
  body { font-size: 1rem; }  /* 16px */
}

/* Desktop */
@media (min-width: 1024px) {
  h1 { font-size: 2.5rem; }  /* 40px */
  h2 { font-size: 2rem; }    /* 32px */
  h3 { font-size: 1.5rem; }  /* 24px */
  body { font-size: 1rem; }  /* 16px */
}
```

### Responsive Spacing

```css
/* Mobile */
.container {
  padding: 1rem;
  margin: 1rem 0;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 1.5rem;
    margin: 1.5rem 0;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    padding: 2rem;
    margin: 2rem 0;
  }
}
```

---

## Best Practices Summary

### Theme Implementation
1. Always use Material-UI theme values instead of hardcoded colors
2. Test all components in all three themes
3. Ensure smooth transitions between themes
4. Store theme preference in localStorage
5. Provide clear theme selection UI

### Component Development
1. Use semantic color names (primary, secondary, error, etc.)
2. Leverage Material-UI components for automatic theme support
3. Add custom components that respect theme values
4. Include hover and focus states
5. Maintain consistent spacing

### Accessibility
1. Ensure minimum 4.5:1 contrast ratios
2. Test with screen readers
3. Provide keyboard navigation
4. Include ARIA labels where needed
5. Use semantic HTML structure

### Performance
1. Minimize theme transition overhead
2. Use CSS transitions instead of JavaScript animations
3. Optimize component re-renders during theme changes
4. Lazy load heavy components
5. Cache theme configurations

### Code Organization
1. Centralize theme definitions
2. Use TypeScript for type safety
3. Document theme-specific behaviors
4. Create reusable themed components
5. Follow consistent naming conventions

### Footer design 

Add footer text on each page with "© {current_year} ZoomInfo. All rights reserved."
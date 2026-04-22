import React, { useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, HashRouter } from 'react-router-dom';
import { Box, Tabs, Tab, Paper } from '@mui/material';
import { Prompts } from './Prompts';
import Tools from './Tools';
import { Agents } from './Agents';
import { AgentSchedules } from './AgentSchedules';
import { ExecutionContext } from './ExecutionContext';
import { MicroApps } from './MicroApps';
import { DataStorage } from './DataStorage';
import { Users } from './Users';
import { ZoomInfoApi } from "./ZoomInfoApi";
import { Snowflake } from './Snowflake';
import PadffaCompliance from './PadffaCompliance';
import { useRouteNotification } from '@zoominfo-chat/micro-app-core';
 
interface RouteConfig {
  path: string;
  label: string;
  component: React.ReactNode;
}

const routes: RouteConfig[] = [
  { path: '/prompts', label: 'Prompts', component: <Prompts /> },
  { path: '/tools', label: 'Tools', component: <Tools /> },
  { path: '/agents', label: 'Agents', component: <Agents /> },
  { path: '/agent-schedules/*', label: 'Agent Schedules', component: <AgentSchedules /> },
  { path: '/zoominfo-api', label: 'ZoomInfo APIs', component: <ZoomInfoApi /> },
  { path: '/execution-context', label: 'Execution Context', component: <ExecutionContext /> },
  { path: '/micro-apps', label: 'Micro Apps', component: <MicroApps /> },
  { path: '/data-storage/*', label: 'Data Storage', component: <DataStorage /> },
  { path: '/users', label: 'Users', component: <Users /> },
  { path: '/snowflake', label: 'Snowflake', component: <Snowflake /> },
  { path: '/padffa-compliance', label: 'PADFFA Compliance', component: <PadffaCompliance /> },
];

function MainRouter() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notifyRouteChange } = useRouteNotification();

  useEffect(() => {
    notifyRouteChange(location.pathname);
  }, [location, notifyRouteChange]);

  // Redirect to /prompts if at root
  useEffect(() => {
    if (location.pathname === '/') {
      navigate('/prompts', { replace: true });
    }
  }, [location.pathname, navigate]);

  // Determine current tab based on location
  const getCurrentTab = () => {
    const path = location.pathname;
    const index = routes.findIndex(route => {
      // Handle wildcard routes like /data-storage/*
      if (route.path.endsWith('/*')) {
        return path.startsWith(route.path.replace('/*', ''));
      }
      return path === route.path;
    });
    return index !== -1 ? index : 0;
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    const route = routes[newValue];
    // Remove /* suffix for navigation
    const path = route.path.replace('/*', '');
    navigate(path);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={getCurrentTab()} 
          onChange={handleTabChange} 
          aria-label="navigation tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          {routes.map((route, index) => (
            <Tab 
              key={route.path} 
              label={route.label}
              id={`tab-${index}`}
              aria-controls={`tabpanel-${index}`}
            />
          ))}
        </Tabs>
      </Paper>

      <Box sx={{ p: 3 }}>
        <Routes>
          {routes.map((route) => (
            <Route 
              key={route.path} 
              path={route.path} 
              element={route.component} 
            />
          ))}
        </Routes>
      </Box>
    </Box>
  );
}

export default function Main() {
  return <HashRouter><MainRouter /></HashRouter>
}

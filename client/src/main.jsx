import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { Layout } from './components/layout';
import { Loading } from './components/shared';
import { AuthPage } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { Deployments, DeploymentDetail } from './pages/Deployments';
import './style.css';
function App(){const {user,loading}=useAuth(); if(loading)return <Loading/>; return <Routes><Route path="/login" element={user?<Navigate to="/" replace/>:<AuthPage key="login"/>}/><Route path="/register" element={user?<Navigate to="/" replace/>:<AuthPage key="register" register/>}/><Route element={user?<Layout/>:<Navigate to="/login" replace/>}><Route index element={<Dashboard/>}/><Route path="projects" element={<Projects/>}/><Route path="deployments" element={<Deployments/>}/><Route path="deployments/:id" element={<DeploymentDetail/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><App/></AuthProvider></BrowserRouter>);

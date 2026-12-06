import { useState } from 'react';
import './App.css'
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Points from './pages/Points';
import Rewards from './pages/Rewards';
import History from './pages/History';

function App() {
  const [currentPage, setCurrentPage] = useState('login');

  if (currentPage === 'login') {
    return (
    <Login 
      onLogin={() => setCurrentPage('dashboard')}
      onNavigate = {setCurrentPage}
    />
  );
  }

  if (currentPage === 'register') {
    return (
      <Register 
        currentPage = {currentPage}
        onNavigate = {setCurrentPage}
        />
    );
  }

  if (currentPage === 'dashboard') {
    return (
      <Dashboard 
        currentPage = {currentPage}
        onNavigate = {setCurrentPage}
        />
    );
  }

  if (currentPage === 'tasks') {
    return (
    <Tasks 
      currentPage = {currentPage}
      onNavigate = {setCurrentPage}
    />
    );
  }

  if (currentPage === 'points') {
    return (
    <Points 
      currentPage = {currentPage}
      onNavigate = {setCurrentPage}
    />);
  }

  if (currentPage === 'rewards') {
    return (
    <Rewards 
      currentPage = {currentPage}
      onNavigate = {setCurrentPage}
    />);
}

  if (currentPage === 'history') {
    return (
    <History 
      currentPage = {currentPage}
      onNavigate = {setCurrentPage}
    />);
}
  return <Login onLogin={() => setCurrentPage('dashboard')}/>;
}

export default App

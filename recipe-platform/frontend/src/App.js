// Add this at the top of App.js
import { 
    FaHeart, 
    FaRegHeart, 
    FaBookmark, 
    FaRegBookmark, 
    FaClock, 
    FaUsers, 
    FaStar,
    FaRegStar,
    FaStarHalfAlt,
    FaUtensils,
    FaSearch,
    FaFilter,
    FaPlusCircle,
    FaUserCircle,
    FaEdit,
    FaTrash,
    FaComment,
    FaShare
} from 'react-icons/fa';
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateRecipe from './pages/CreateRecipe';
import RecipeDetail from './pages/RecipeDetail';
import Profile from './pages/Profile';

// Components
import Navbar from './components/Navbar';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <div className="App">
        <Navbar user={user} logout={logout} />
        <div className="container">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route 
              path="/login" 
              element={user ? <Navigate to="/" /> : <Login login={login} />} 
            />
            <Route 
              path="/register" 
              element={user ? <Navigate to="/" /> : <Register login={login} />} 
            />
            <Route 
              path="/create-recipe" 
              element={user ? <CreateRecipe user={user} /> : <Navigate to="/login" />} 
            />
            <Route path="/recipe/:id" element={<RecipeDetail user={user} />} />
            <Route path="/profile/:id" element={<Profile user={user} />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
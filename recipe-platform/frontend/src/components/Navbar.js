import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ user, logout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">🍳 RecipeShare</Link>
      </div>
      
      <div className="navbar-menu">
        <Link to="/">Home</Link>
        
        {user ? (
          <>
            <Link to="/create-recipe">Share Recipe</Link>
            <Link to={`/profile/${user.id}`}>
              <div className="user-info">
                <img 
                  src={user.avatar ? `http://localhost:5000/uploads/${user.avatar}` : 'https://via.placeholder.com/35'} 
                  alt={user.name}
                  className="user-avatar"
                />
                <span>{user.name}</span>
              </div>
            </Link>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
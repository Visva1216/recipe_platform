import React, { useState, useEffect } from 'react';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { FaSearch, FaFilter, FaPlusCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

function Home({ user }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecipes();
  }, [category, search, sort]);

  const fetchRecipes = async () => {
    try {
      let url = 'http://localhost:5000/api/recipes?';
      if (category) url += `category=${category}&`;
      if (search) url += `search=${search}&`;
      if (sort) url += `sort=${sort}`;
      
      const response = await axios.get(url);
      setRecipes(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      setLoading(false);
    }
  };

  const categories = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Vegetarian', 'Vegan'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'rating', label: 'Top Rated' }
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="fade-in">
      <div className="hero-section">
        <h1>Discover & Share Amazing Recipes</h1>
        <p>Join our community of food lovers and share your culinary creations</p>
        {!user && (
          <button 
            className="empty-state-btn" 
            style={{ marginTop: '2rem' }}
            onClick={() => navigate('/register')}
          >
            Get Started 🚀
          </button>
        )}
      </div>

      <div className="search-filter-section">
        <div className="filter-container">
          <div style={{ flex: 1, position: 'relative' }}>
            <FaSearch style={{ 
              position: 'absolute', 
              left: '1.5rem', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#718096'
            }} />
            <input
              type="text"
              placeholder="Search for recipes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              style={{ paddingLeft: '3rem' }}
            />
          </div>
          
          <div style={{ position: 'relative' }}>
            <FaFilter style={{ 
              position: 'absolute', 
              left: '1.5rem', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#718096',
              zIndex: 1
            }} />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value === 'All' ? '' : e.target.value)}
              className="filter-select"
              style={{ paddingLeft: '3rem' }}
            >
              {categories.map(cat => (
                <option key={cat} value={cat === 'All' ? '' : cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="filter-select"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {recipes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🍳</div>
          <h3>No recipes found</h3>
          <p>Be the first to share a recipe with our community!</p>
          {user ? (
            <button 
              className="empty-state-btn"
              onClick={() => navigate('/create-recipe')}
            >
              <FaPlusCircle /> Share Your Recipe
            </button>
          ) : (
            <button 
              className="empty-state-btn"
              onClick={() => navigate('/register')}
            >
              Join to Share Recipes
            </button>
          )}
        </div>
      ) : (
        <div className="recipe-grid">
          {recipes.map(recipe => (
            <RecipeCard key={recipe._id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
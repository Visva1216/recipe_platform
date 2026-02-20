import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaClock, FaUsers, FaStar, FaUserCircle } from 'react-icons/fa';

function RecipeCard({ recipe }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/recipe/${recipe._id}`);
  };

  return (
    <div className="recipe-card" onClick={handleClick}>
      <div className="recipe-image-wrapper">
        <img 
          src={recipe.imageUrl ? `http://localhost:5000/uploads/${recipe.imageUrl}` : 'https://images.unsplash.com/photo-1546069901-ba9596a5e864?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'} 
          alt={recipe.title}
          className="recipe-image"
        />
        <span className="recipe-category">{recipe.category}</span>
      </div>
      
      <div className="recipe-content">
        <h3 className="recipe-title">{recipe.title}</h3>
        <p className="recipe-description">
          {recipe.description?.length > 100 
            ? recipe.description.substring(0, 100) + '...' 
            : recipe.description}
        </p>
        
        <div className="recipe-meta">
          <div className="meta-item">
            <FaClock />
            <span>{recipe.prepTime + recipe.cookTime} mins</span>
          </div>
          <div className="meta-item">
            <FaUsers />
            <span>{recipe.servings} servings</span>
          </div>
          <div className="meta-item">
            <FaStar />
            <span>{recipe.averageRating?.toFixed(1) || '0'}</span>
          </div>
        </div>
        
        <div className="recipe-author">
          <img 
            src={recipe.createdBy?.avatar ? `http://localhost:5000/uploads/${recipe.createdBy.avatar}` : 'https://via.placeholder.com/40'} 
            alt={recipe.createdBy?.name}
            className="author-avatar"
          />
          <div>
            <div className="author-name">{recipe.createdBy?.name}</div>
            <div className="author-role">Recipe Creator</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecipeCard;
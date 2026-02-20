import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    FaHeart, 
    FaRegHeart, 
    FaBookmark, 
    FaRegBookmark, 
    FaClock, 
    FaUsers, 
    FaStar,
    FaRegStar,
    FaUtensils,
    FaComment,
    FaShare
} from 'react-icons/fa';
import LoadingSpinner from '../components/LoadingSpinner';

function RecipeDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchRecipe();
  }, [id]);

  const fetchRecipe = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/recipes/${id}`);
      setRecipe(response.data);
      if (user) {
        setLiked(response.data.likes?.includes(user.id));
        // Check if saved (you'll need to implement this)
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recipe:', error);
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      showToastMessage('Please login to like recipes');
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:5000/api/recipes/${id}/like`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setLiked(response.data.liked);
      setRecipe({ 
        ...recipe, 
        likes: recipe.likes + (response.data.liked ? 1 : -1) 
      });
      showToastMessage(response.data.liked ? 'Added to favorites!' : 'Removed from favorites');
    } catch (error) {
      console.error('Error liking recipe:', error);
    }
  };

  const handleSave = async () => {
    if (!user) {
      showToastMessage('Please login to save recipes');
      navigate('/login');
      return;
    }
    setSaved(!saved);
    showToastMessage(saved ? 'Recipe removed from saved' : 'Recipe saved!');
  };

  const handleRating = async (rating) => {
    if (!user) {
      showToastMessage('Please login to rate recipes');
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`http://localhost:5000/api/recipes/${id}/rate`,
        { rating },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setRecipe({ ...recipe, averageRating: response.data.averageRating });
      setUserRating(rating);
      showToastMessage('Rating submitted! Thanks for your feedback ⭐');
    } catch (error) {
      console.error('Error rating recipe:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) {
      showToastMessage('Please login to comment');
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`http://localhost:5000/api/recipes/${id}/comments`,
        { text: comment },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setRecipe({
        ...recipe,
        comments: [response.data, ...(recipe.comments || [])]
      });
      setComment('');
      showToastMessage('Comment added successfully!');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`star ${i <= (hoverRating || userRating || Math.round(recipe?.averageRating || 0)) ? 'filled' : ''}`}
          onClick={() => handleRating(i)}
          onMouseEnter={() => setHoverRating(i)}
          onMouseLeave={() => setHoverRating(0)}
        >
          {i <= (hoverRating || userRating || Math.round(recipe?.averageRating || 0)) ? '★' : '☆'}
        </span>
      );
    }
    return stars;
  };

  if (loading) return <LoadingSpinner />;
  if (!recipe) return <div>Recipe not found</div>;

  return (
    <>
      <div className="recipe-detail fade-in">
        <div className="recipe-detail-header">
          <img 
            src={recipe.imageUrl ? `http://localhost:5000/uploads/${recipe.imageUrl}` : 'https://images.unsplash.com/photo-1546069901-ba9596a5e864?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'} 
            alt={recipe.title}
            className="recipe-detail-image"
          />
          
          <h1 className="recipe-detail-title">{recipe.title}</h1>
          
          <div className="recipe-detail-meta">
            <div className="meta-card">
              <div className="meta-icon"><FaClock /></div>
              <div className="meta-label">Prep Time</div>
              <div className="meta-value">{recipe.prepTime} min</div>
            </div>
            <div className="meta-card">
              <div className="meta-icon"><FaClock /></div>
              <div className="meta-label">Cook Time</div>
              <div className="meta-value">{recipe.cookTime} min</div>
            </div>
            <div className="meta-card">
              <div className="meta-icon"><FaUsers /></div>
              <div className="meta-label">Servings</div>
              <div className="meta-value">{recipe.servings}</div>
            </div>
            <div className="meta-card">
              <div className="meta-icon"><FaUtensils /></div>
              <div className="meta-label">Difficulty</div>
              <div className="meta-value">{recipe.difficulty}</div>
            </div>
          </div>
        </div>

        <div className="interaction-bar">
          <button 
            className={`interaction-btn like-btn ${liked ? 'liked' : ''}`}
            onClick={handleLike}
          >
            {liked ? <FaHeart /> : <FaRegHeart />}
            <span>{recipe.likes?.length || 0} Likes</span>
          </button>
          
          <button 
            className={`interaction-btn save-btn ${saved ? 'saved' : ''}`}
            onClick={handleSave}
          >
            {saved ? <FaBookmark /> : <FaRegBookmark />}
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
          
          <button className="interaction-btn">
            <FaShare />
            <span>Share</span>
          </button>
        </div>

        <div className="rating-container">
          <div className="stars">
            {renderStars()}
          </div>
          <div className="rating-value">
            {recipe.averageRating?.toFixed(1) || '0'} out of 5
          </div>
        </div>

        <div className="recipe-section">
          <h2 className="section-title">Description</h2>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#4A5568' }}>
            {recipe.description}
          </p>
        </div>

        <div className="recipe-section">
          <h2 className="section-title">Ingredients</h2>
          <div className="ingredients-grid">
            {recipe.ingredients?.map((ingredient, index) => (
              <div key={index} className="ingredient-item">
                {ingredient}
              </div>
            ))}
          </div>
        </div>

        <div className="recipe-section">
          <h2 className="section-title">Instructions</h2>
          <div className="instructions-list">
            {recipe.instructions?.map((step, index) => (
              <div key={index} className="instruction-step">
                {step}
              </div>
            ))}
          </div>
        </div>

        <div className="comments-section">
          <h2 className="section-title">
            <FaComment /> Comments ({recipe.comments?.length || 0})
          </h2>
          
          {user && (
            <form onSubmit={handleComment} className="comment-form">
              <textarea
                rows="4"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts about this recipe... Did you try it? Any modifications?"
                required
              ></textarea>
              <button type="submit" className="comment-submit-btn">
                Post Comment
              </button>
            </form>
          )}

          <div style={{ clear: 'both' }}>
            {recipe.comments?.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">💭</div>
                <h3>No comments yet</h3>
                <p>Be the first to share your thoughts about this recipe!</p>
                {!user && (
                  <button 
                    className="empty-state-btn"
                    onClick={() => navigate('/login')}
                  >
                    Login to Comment
                  </button>
                )}
              </div>
            ) : (
              recipe.comments?.map(comment => (
                <div key={comment._id} className="comment-card">
                  <div className="comment-header">
                    <img 
                      src={comment.user?.avatar ? `http://localhost:5000/uploads/${comment.user.avatar}` : 'https://via.placeholder.com/50'} 
                      alt={comment.user?.name}
                      className="comment-avatar"
                    />
                    <div>
                      <div className="comment-author">{comment.user?.name}</div>
                      <div className="comment-date">
                        {new Date(comment.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showToast && (
        <div className="toast success">
          <span>✅</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}

export default RecipeDetail;
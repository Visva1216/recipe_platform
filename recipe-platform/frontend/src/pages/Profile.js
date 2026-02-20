import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/LoadingSpinner';

function Profile({ user }) {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [userRecipes, setUserRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/users/profile/${id}`);
      setProfile(response.data.user);
      setUserRecipes(response.data.recipes);
      setBio(response.data.user.bio);
      setName(response.data.user.name);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put('http://localhost:5000/api/users/profile',
        { name, bio },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setProfile({ ...profile, name: response.data.name, bio: response.data.bio });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!profile) return <div>Profile not found</div>;

  const isOwnProfile = user && user.id === id;

  return (
    <div>
      <div style={{
        background: 'white',
        borderRadius: '15px',
        padding: '40px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
        marginBottom: '40px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
          <img 
            src={profile.avatar ? `http://localhost:5000/uploads/${profile.avatar}` : 'https://via.placeholder.com/150'} 
            alt={profile.name}
            style={{
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              objectFit: 'cover'
            }}
          />
          
          <div style={{ flex: 1 }}>
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    marginBottom: '10px',
                    padding: '5px',
                    width: '100%'
                  }}
                />
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '10px',
                    marginBottom: '10px'
                  }}
                />
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={handleUpdateProfile} className="btn" style={{ width: 'auto' }}>
                    Save
                  </button>
                  <button onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ width: 'auto' }}>
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>{profile.name}</h1>
                <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '20px' }}>{profile.bio}</p>
                <p style={{ color: '#999' }}>Member since {new Date(profile.createdAt).toLocaleDateString()}</p>
                {isOwnProfile && (
                  <button onClick={() => setIsEditing(true)} className="btn" style={{ width: 'auto', marginTop: '10px' }}>
                    Edit Profile
                  </button>
                )}
              </>
            )}
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff6b6b' }}>
              {userRecipes.length}
            </div>
            <div style={{ color: '#666' }}>Recipes</div>
          </div>
        </div>
      </div>
      
      <h2 style={{ marginBottom: '20px' }}>{profile.name}'s Recipes</h2>
      
      {userRecipes.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666' }}>No recipes shared yet.</p>
      ) : (
        <div className="recipe-grid">
          {userRecipes.map(recipe => (
            <RecipeCard key={recipe._id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Profile;
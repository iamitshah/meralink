import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, UserPlus, Share2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function PublicProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/public/${username}`);
      setProfile(response.data);
      
      await axios.post(`${BACKEND_URL}/api/analytics/track?event_type=view&username=${username}`);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      setError(error.response?.status === 404 ? 'Profile not found' : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockClick = async (block) => {
    if (block.url) {
      await axios.post(`${BACKEND_URL}/api/analytics/track?event_type=click&block_id=${block.block_id}&username=${username}`);
      window.open(block.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `Check out ${profile?.name}'s profile on MeraLink!`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile?.name} | MeraLink`,
          text: shareText,
          url: shareUrl
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        alert('Profile link copied to clipboard!');
      } catch (error) {
        alert(`Share this profile: ${shareUrl}`);
      }
    }
  };

  const getButtonStyle = () => {
    const borderRadius =
      profile?.theme?.button_style === 'rounded'
        ? '12px'
        : profile?.theme?.button_style === 'pill'
        ? '9999px'
        : '4px';
    
    return {
      backgroundColor: profile?.theme?.button_color || '#4F46E5',
      color: profile?.theme?.button_text_color || '#FFFFFF',
      borderRadius
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold" style={{ fontFamily: 'Space Grotesk' }}>{error}</h1>
          <p className="text-muted-foreground">The profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const ungroupedBlocks = profile.blocks.filter(b => !b.folder_id);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: profile?.theme?.background_color || '#FFFFFF',
        color: profile?.theme?.text_color || '#0A0A0A',
        fontFamily: profile?.theme?.font_family || 'DM Sans'
      }}
      data-testid="public-profile"
    >
      {/* Header Background with Profile */}
      <div className="relative">
        {/* Header Background Image */}
        <div 
          className="w-full h-48 bg-gradient-to-br from-pink-200 via-purple-200 to-blue-200 relative overflow-hidden"
          style={{
            backgroundImage: profile?.header_image ? `url(${profile.header_image})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {/* Decorative Pattern Overlay */}
          {!profile?.header_image && (
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-4 left-8 w-12 h-12 rounded-full bg-pink-400"></div>
              <div className="absolute top-12 right-16 w-8 h-8 rounded-full bg-blue-400"></div>
              <div className="absolute top-8 left-1/3 w-10 h-10 rounded-full bg-yellow-300"></div>
              <div className="absolute top-20 right-1/4 w-14 h-14 rounded-full bg-purple-300"></div>
              <div className="absolute top-6 right-8 w-6 h-6 rounded-full bg-pink-300"></div>
            </div>
          )}
        </div>

        {/* Profile Picture - Overlapping Header */}
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-16">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
          >
            <Avatar className="w-32 h-32 border-4 border-white shadow-2xl">
              <AvatarImage src={profile?.picture} alt={profile?.name} />
              <AvatarFallback 
                className="text-4xl font-bold"
                style={{ backgroundColor: profile?.theme?.button_color, color: profile?.theme?.button_text_color }}
              >
                {profile?.name?.charAt(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </motion.div>
        </div>

        {/* Action Buttons - Top Right */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-colors"
            title="Add contact"
          >
            <UserPlus className="w-5 h-5 text-gray-700" />
          </button>
          <button 
            className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-colors"
            title="Share profile"
          >
            <Share2 className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Profile Content */}
      <div className="max-w-2xl mx-auto px-6 pt-24 pb-12 space-y-8">
        {/* Profile Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-center space-y-4"
        >
          <h1 className="text-4xl font-bold tracking-tight" style={{ fontFamily: 'Space Grotesk' }} data-testid="profile-name">
            {profile?.name}
          </h1>
          
          {profile?.bio && (
            <p className="text-lg opacity-90 max-w-lg mx-auto flex items-center justify-center gap-2" data-testid="profile-bio">
              <span>🌸</span>
              {profile.bio}
              <span>🌸</span>
            </p>
          )}

          {/* Social Icons */}
          <div className="flex justify-center gap-4 text-gray-700 mt-6">
            <a href="#" className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-500 transition-colors">
              <span className="text-lg">💻</span>
            </a>
            <a href="#" className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-500 transition-colors">
              <span className="text-lg">📷</span>
            </a>
            <a href="#" className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-500 transition-colors">
              <span className="text-lg">✖️</span>
            </a>
          </div>
        </motion.div>

        {/* Blocks */}
        <div className="space-y-4">
          {ungroupedBlocks.map((block, index) => (
            <BlockRenderer
              key={block.block_id}
              block={block}
              onClick={() => handleBlockClick(block)}
              style={getButtonStyle()}
              index={index}
            />
          ))}
        </div>

        {profile?.blocks?.length === 0 && (
          <div className="text-center py-12 opacity-60">
            <p>No content yet</p>
          </div>
        )}

        {/* Footer Branding */}
        <div className="text-center pt-8 space-y-2">
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Made with</p>
          <a
            href="/"
            className="text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors"
            style={{ fontFamily: 'Space Grotesk' }}
          >
            MeraLink
          </a>
        </div>
      </div>
    </div>
  );
}

function BlockRenderer({ block, onClick, style, index }) {
  if (block.type === 'text') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="p-6 rounded-xl border-2"
        style={{
          backgroundColor: `${style.backgroundColor}10`,
          borderColor: `${style.backgroundColor}30`
        }}
        data-testid={`block-${block.block_id}`}
      >
        {block.title && <h3 className="font-semibold mb-2 flex items-center justify-center gap-2">
          <span>✨</span>
          {block.title}
          <span>✨</span>
        </h3>}
        {block.content && <p className="opacity-80 text-center">{block.content}</p>}
      </motion.div>
    );
  }

  if (block.type === 'image') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="overflow-hidden rounded-xl border-2 border-gray-200"
        data-testid={`block-${block.block_id}`}
      >
        {block.url && (
          <img
            src={block.url}
            alt={block.title || 'Image'}
            className="w-full h-auto"
          />
        )}
        {block.title && (
          <div className="p-4 text-center border-t-2 border-gray-200">
            <h3 className="font-semibold">{block.title}</h3>
          </div>
        )}
      </motion.div>
    );
  }

  if (block.type === 'video') {
    const videoId = block.url?.includes('youtube.com') || block.url?.includes('youtu.be')
      ? block.url.split('v=')[1]?.split('&')[0] || block.url.split('/').pop()
      : null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="space-y-2"
        data-testid={`block-${block.block_id}`}
      >
        {block.title && <h3 className="font-semibold text-center">{block.title}</h3>}
        {videoId ? (
          <div className="aspect-video rounded-xl overflow-hidden border-2 border-gray-200">
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${videoId}`}
              title={block.title || 'Video'}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        ) : (
          <button
            onClick={onClick}
            className="w-full p-5 rounded-xl font-semibold text-lg transition-all hover:scale-[1.02] hover:shadow-xl flex items-center justify-center border-2"
            style={{
              ...style,
              borderColor: style.backgroundColor
            }}
          >
            <span>{block.title || 'Watch Video'}</span>
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onClick={onClick}
      className="w-full p-5 rounded-xl font-semibold text-lg transition-all hover:scale-[1.02] hover:shadow-xl border-2"
      style={{
        ...style,
        borderColor: style.backgroundColor
      }}
      data-testid={`block-${block.block_id}`}
    >
      <span className="flex items-center justify-center gap-2">
        {block.title && block.title.includes('💝') ? block.title : (
          <>
            {block.title || 'Link'}
          </>
        )}
      </span>
    </motion.button>
  );
}

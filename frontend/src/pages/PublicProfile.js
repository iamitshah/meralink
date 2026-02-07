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
            <Avatar 
              className="w-32 h-32 border-white"
              style={{
                borderWidth: `${profile?.theme?.profile_border || 4}px`,
                boxShadow: `0 ${profile?.theme?.profile_shadow || 20}px ${(profile?.theme?.profile_shadow || 20) * 1.5}px rgba(0,0,0,0.2)`,
                borderColor: profile?.theme?.profile_border_color || '#FFFFFF'
              }}
            >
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
            onClick={handleShare}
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
              {profile.bio.length > 150 && profile?.theme?.collapse_bio ? (
                <>
                  <span>🌸</span>
                  {profile.bio.substring(0, 150)}...
                  <span>🌸</span>
                </>
              ) : (
                <>
                  <span>🌸</span>
                  {profile.bio}
                  <span>🌸</span>
                </>
              )}
            </p>
          )}

          {/* Social Icons */}
          {profile?.social_links && Object.keys(profile.social_links).length > 0 && (
            <div className="flex justify-center gap-3 mt-6">
              {profile.social_links.website && (
                <a 
                  href={profile.social_links.website} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  style={{
                    width: `${profile?.theme?.social_icon_size || 40}px`,
                    height: `${profile?.theme?.social_icon_size || 40}px`
                  }}
                >
                  <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                </a>
              )}
              {profile.social_links.instagram && (
                <a href={profile.social_links.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M7.8,2H16.2C19.4,2 22,4.6 22,7.8V16.2A5.8,5.8 0 0,1 16.2,22H7.8C4.6,22 2,19.4 2,16.2V7.8A5.8,5.8 0 0,1 7.8,2M7.6,4A3.6,3.6 0 0,0 4,7.6V16.4C4,18.39 5.61,20 7.6,20H16.4A3.6,3.6 0 0,0 20,16.4V7.6C20,5.61 18.39,4 16.4,4H7.6M17.25,5.5A1.25,1.25 0 0,1 18.5,6.75A1.25,1.25 0 0,1 17.25,8A1.25,1.25 0 0,1 16,6.75A1.25,1.25 0 0,1 17.25,5.5M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9Z"/></svg>
                </a>
              )}
              {profile.social_links.twitter && (
                <a href={profile.social_links.twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:bg-gray-800 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
              )}
              {profile.social_links.linkedin && (
                <a href={profile.social_links.linkedin} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
                </a>
              )}
              {profile.social_links.youtube && (
                <a href={profile.social_links.youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M10,15L15.19,12L10,9V15M21.56,7.17C21.69,7.64 21.78,8.27 21.84,9.07C21.91,9.87 21.94,10.56 21.94,11.16L22,12C22,14.19 21.84,15.8 21.56,16.83C21.31,17.73 20.73,18.31 19.83,18.56C19.36,18.69 18.5,18.78 17.18,18.84C15.88,18.91 14.69,18.94 13.59,18.94L12,19C7.81,19 5.2,18.84 4.17,18.56C3.27,18.31 2.69,17.73 2.44,16.83C2.31,16.36 2.22,15.73 2.16,14.93C2.09,14.13 2.06,13.44 2.06,12.84L2,12C2,9.81 2.16,8.2 2.44,7.17C2.69,6.27 3.27,5.69 4.17,5.44C4.64,5.31 5.5,5.22 6.82,5.16C8.12,5.09 9.31,5.06 10.41,5.06L12,5C16.19,5 18.8,5.16 19.83,5.44C20.73,5.69 21.31,6.27 21.56,7.17Z"/></svg>
                </a>
              )}
              {profile.social_links.tiktok && (
                <a href={profile.social_links.tiktok} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:bg-gray-800 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16.6,5.82s.51.5,0,0A4.278,4.278,0,0,1,15.54,3h-3.09V12.4a2.592,2.592,0,0,1-2.59,2.5c-1.42,0-2.6-1.16-2.6-2.6c0-1.72,1.66-3.01,3.37-2.48V6.66c-3.45-.46-6.47,2.22-6.47,5.64c0,3.33,2.76,5.7,5.69,5.7c3.14,0,5.69-2.55,5.69-5.7V9.01a7.35,7.35,0,0,0,4.3,1.38V7.3s-1.88.09-3.24-1.48Z"/></svg>
                </a>
              )}
              {profile.social_links.email && (
                <a href={`mailto:${profile.social_links.email}`} className="w-10 h-10 rounded-full bg-gray-700 text-white flex items-center justify-center hover:bg-gray-800 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </a>
              )}
            </div>
          )}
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

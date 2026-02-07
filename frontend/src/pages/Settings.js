import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, AtSign } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import axios from 'axios';
import DashboardLayout from '../components/EditorLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Settings() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    bio: '',
    picture: '',
    header_image: '',
    social_links: {
      website: '',
      instagram: '',
      twitter: '',
      linkedin: '',
      youtube: '',
      tiktok: '',
      email: ''
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (user && !user.username) {
      toast.info('Please claim your username to continue');
    }
  }, [user]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/auth/me`, { withCredentials: true });
      setUser(response.data);
      setUsername(response.data.username || '');
      setProfileData({
        name: response.data.name || '',
        bio: response.data.bio || '',
        picture: response.data.picture || '',
        header_image: response.data.header_image || '',
        social_links: response.data.social_links || {
          website: '',
          instagram: '',
          twitter: '',
          linkedin: '',
          youtube: '',
          tiktok: '',
          email: ''
        }
      });
    } catch (error) {
      console.error('Failed to fetch user:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckUsername = async () => {
    if (!username || username.length < 3) {
      setUsernameAvailable(false);
      return;
    }

    setCheckingUsername(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/username/check`, { username });
      setUsernameAvailable(response.data.available);
      if (!response.data.available && username !== user?.username) {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error('Failed to check username');
    } finally {
      setCheckingUsername(false);
    }
  };

  const handleClaimUsername = async () => {
    try {
      await axios.post(`${BACKEND_URL}/api/username/claim`, { username }, { withCredentials: true });
      toast.success('Username claimed successfully!');
      await fetchUser();
      navigate('/editor');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to claim username');
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await axios.put(`${BACKEND_URL}/api/profile`, profileData, { withCredentials: true });
      toast.success('Profile updated successfully!');
      fetchUser();
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-2xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>Settings</h1>
            <p className="text-slate-600 mt-1">Manage your account and profile</p>
          </div>

        <Card>
          <CardHeader>
            <CardTitle>Username</CardTitle>
            <CardDescription>
              {user?.username ? 'Your unique username for your MeraLink page' : 'Claim your unique username'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    meralink.com/
                  </span>
                  <Input
                    data-testid="settings-username-input"
                    id="username"
                    placeholder="yourname"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''));
                      setUsernameAvailable(null);
                    }}
                    onBlur={handleCheckUsername}
                    disabled={!!user?.username}
                    className="pl-32"
                  />
                </div>
                {!user?.username && (
                  <Button
                    data-testid="claim-username-settings-btn"
                    onClick={handleClaimUsername}
                    disabled={!username || username.length < 3 || usernameAvailable === false || checkingUsername}
                  >
                    {checkingUsername ? 'Checking...' : 'Claim'}
                  </Button>
                )}
              </div>
              {usernameAvailable === true && username !== user?.username && (
                <p className="text-sm text-green-600">Username is available!</p>
              )}
              {usernameAvailable === false && username !== user?.username && (
                <p className="text-sm text-destructive">Username is not available</p>
              )}
              {user?.username && (
                <p className="text-sm text-muted-foreground">
                  Your profile: <a href={`/${user.username}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">meralink.com/{user.username}</a>
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your public profile details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  data-testid="settings-name-input"
                  id="name"
                  placeholder="Your name"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                data-testid="settings-bio-input"
                id="bio"
                placeholder="Tell us about yourself"
                value={profileData.bio}
                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="picture">Profile Picture URL</Label>
              <Input
                data-testid="settings-picture-input"
                id="picture"
                placeholder="https://example.com/picture.jpg"
                value={profileData.picture}
                onChange={(e) => setProfileData({ ...profileData, picture: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="header_image">Header Background Image URL</Label>
              <Input
                id="header_image"
                placeholder="https://example.com/header.jpg"
                value={profileData.header_image}
                onChange={(e) => setProfileData({ ...profileData, header_image: e.target.value })}
              />
            </div>

            <Button
              data-testid="update-profile-btn"
              onClick={handleUpdateProfile}
              className="w-full"
            >
              Update Profile
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Social Links</CardTitle>
            <CardDescription>Add your social media profiles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>🌐 Website URL</Label>
              <Input
                placeholder="https://yourwebsite.com"
                value={profileData.social_links.website}
                onChange={(e) => setProfileData({ ...profileData, social_links: { ...profileData.social_links, website: e.target.value }})}
              />
            </div>

            <div className="space-y-2">
              <Label>📷 Instagram URL</Label>
              <Input
                placeholder="https://instagram.com/yourusername"
                value={profileData.social_links.instagram}
                onChange={(e) => setProfileData({ ...profileData, social_links: { ...profileData.social_links, instagram: e.target.value }})}
              />
            </div>

            <div className="space-y-2">
              <Label>✖️ Twitter/X URL</Label>
              <Input
                placeholder="https://twitter.com/yourusername"
                value={profileData.social_links.twitter}
                onChange={(e) => setProfileData({ ...profileData, social_links: { ...profileData.social_links, twitter: e.target.value }})}
              />
            </div>

            <div className="space-y-2">
              <Label>💼 LinkedIn URL</Label>
              <Input
                placeholder="https://linkedin.com/in/yourusername"
                value={profileData.social_links.linkedin}
                onChange={(e) => setProfileData({ ...profileData, social_links: { ...profileData.social_links, linkedin: e.target.value }})}
              />
            </div>

            <div className="space-y-2">
              <Label>🎥 YouTube URL</Label>
              <Input
                placeholder="https://youtube.com/@yourusername"
                value={profileData.social_links.youtube}
                onChange={(e) => setProfileData({ ...profileData, social_links: { ...profileData.social_links, youtube: e.target.value }})}
              />
            </div>

            <div className="space-y-2">
              <Label>🎵 TikTok URL</Label>
              <Input
                placeholder="https://tiktok.com/@yourusername"
                value={profileData.social_links.tiktok}
                onChange={(e) => setProfileData({ ...profileData, social_links: { ...profileData.social_links, tiktok: e.target.value }})}
              />
            </div>

            <div className="space-y-2">
              <Label>📧 Email</Label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={profileData.social_links.email}
                onChange={(e) => setProfileData({ ...profileData, social_links: { ...profileData.social_links, email: e.target.value }})}
              />
            </div>

            <Button
              onClick={handleUpdateProfile}
              className="w-full"
            >
              Save Social Links
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={user?.email}
                  disabled
                  className="pl-10 bg-muted"
                />
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
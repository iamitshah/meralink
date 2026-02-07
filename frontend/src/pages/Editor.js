import { useState, useEffect } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Upload, Link as LinkIcon, Type, Image as ImageIcon, Video, Share2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';
import axios from 'axios';
import EditorLayout from '../components/EditorLayout';
import SortableBlockItem from '../components/SortableBlockItem';
import MobilePreview from '../components/MobilePreview';
import StylePanelEnhanced from '../components/StylePanelEnhanced';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Editor() {
  const [user, setUser] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [theme, setTheme] = useState(null);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [blockForm, setBlockForm] = useState({
    type: 'link',
    title: '',
    content: '',
    url: '',
    thumbnail: ''
  });
  const [profileData, setProfileData] = useState({
    name: '',
    bio: '',
    picture: ''
  });
  const [loading, setLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, blocksRes, themeRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/auth/me`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/blocks`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/theme`, { withCredentials: true })
      ]);

      setUser(userRes.data);
      setProfileData({
        name: userRes.data.name || '',
        bio: userRes.data.bio || '',
        picture: userRes.data.picture || ''
      });
      setBlocks(blocksRes.data.filter(b => !b.folder_id));
      setTheme(themeRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load editor');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (active && over && active.id !== over.id) {
      const oldIndex = blocks.findIndex(b => b.block_id === active.id);
      const newIndex = blocks.findIndex(b => b.block_id === over.id);
      
      const newBlocks = arrayMove(blocks, oldIndex, newIndex);
      setBlocks(newBlocks);

      try {
        const reorderData = newBlocks.map((block, index) => ({
          block_id: block.block_id,
          order: index
        }));
        await axios.post(`${BACKEND_URL}/api/blocks/reorder`, reorderData, { withCredentials: true });
      } catch (error) {
        toast.error('Failed to reorder blocks');
        fetchData();
      }
    }
  };

  const handleCreateBlock = async () => {
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/blocks`,
        blockForm,
        { withCredentials: true }
      );
      setBlocks([...blocks, response.data]);
      setShowBlockDialog(false);
      resetBlockForm();
      toast.success('Block created!');
    } catch (error) {
      toast.error('Failed to create block');
    }
  };

  const handleUpdateBlock = async () => {
    try {
      const { type, ...updateData } = blockForm;
      const response = await axios.put(
        `${BACKEND_URL}/api/blocks/${editingBlock.block_id}`,
        updateData,
        { withCredentials: true }
      );
      setBlocks(blocks.map(b => b.block_id === editingBlock.block_id ? response.data : b));
      setShowBlockDialog(false);
      setEditingBlock(null);
      resetBlockForm();
      toast.success('Block updated!');
    } catch (error) {
      toast.error('Failed to update block');
    }
  };

  const handleDeleteBlock = async (blockId) => {
    try {
      await axios.delete(`${BACKEND_URL}/api/blocks/${blockId}`, { withCredentials: true });
      setBlocks(blocks.filter(b => b.block_id !== blockId));
      toast.success('Block deleted');
    } catch (error) {
      toast.error('Failed to delete block');
    }
  };

  const handleToggleActive = async (block) => {
    try {
      const response = await axios.put(
        `${BACKEND_URL}/api/blocks/${block.block_id}`,
        { is_active: !block.is_active },
        { withCredentials: true }
      );
      setBlocks(blocks.map(b => b.block_id === block.block_id ? response.data : b));
    } catch (error) {
      toast.error('Failed to update block');
    }
  };

  const handleProfileUpdate = async () => {
    try {
      const response = await axios.put(
        `${BACKEND_URL}/api/profile`,
        profileData,
        { withCredentials: true }
      );
      setUser(response.data);
      toast.success('Profile updated!');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleThemeUpdate = async (updates) => {
    try {
      const response = await axios.put(
        `${BACKEND_URL}/api/theme`,
        updates,
        { withCredentials: true }
      );
      setTheme(response.data);
      toast.success('Theme updated!');
    } catch (error) {
      toast.error('Failed to update theme');
    }
  };

  const resetBlockForm = () => {
    setBlockForm({
      type: 'link',
      title: '',
      content: '',
      url: '',
      thumbnail: ''
    });
  };

  const openEditDialog = (block) => {
    setEditingBlock(block);
    setBlockForm({
      type: block.type,
      title: block.title || '',
      content: block.content || '',
      url: block.url || '',
      thumbnail: block.thumbnail || ''
    });
    setShowBlockDialog(true);
  };

  const BlockIcon = ({ type }) => {
    const icons = {
      link: <LinkIcon className="w-4 h-4" />,
      text: <Type className="w-4 h-4" />,
      image: <ImageIcon className="w-4 h-4" />,
      video: <Video className="w-4 h-4" />,
      social: <Share2 className="w-4 h-4" />
    };
    return icons[type] || icons.link;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user?.username) {
    return (
      <EditorLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="bg-white p-8 rounded-2xl shadow-lg text-center space-y-4 max-w-md">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk' }}>
              Claim your username first
            </h2>
            <p className="text-slate-600">
              You need to claim a username before you can start editing your profile.
            </p>
            <Button onClick={() => window.location.href = '/settings'} className="bg-indigo-600 hover:bg-indigo-700">
              Go to Settings
            </Button>
          </div>
        </div>
      </EditorLayout>
    );
  }

  return (
    <EditorLayout>
      <div className="flex-1 flex" style={{ marginRight: '360px' }}>
        {/* Main Editor Area */}
        <div className="flex-1 p-8 overflow-auto">
          <div className="max-w-2xl mx-auto space-y-8">
            {/* Profile Section */}
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 space-y-6">
              <h2 className="text-xl font-bold tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
                Profile
              </h2>

              {/* Profile Picture */}
              <div className="flex items-center gap-6">
                <Avatar className="w-24 h-24 border-4 border-slate-200">
                  <AvatarImage src={profileData.picture} alt={profileData.name} />
                  <AvatarFallback className="text-2xl font-bold bg-indigo-100 text-indigo-600">
                    {profileData.name?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Profile Picture URL</Label>
                  <div className="flex gap-2">
                    <Input
                      data-testid="profile-picture-input"
                      placeholder="https://example.com/picture.jpg"
                      value={profileData.picture}
                      onChange={(e) => setProfileData({ ...profileData, picture: e.target.value })}
                      className="rounded-lg"
                    />
                    <Button
                      onClick={handleProfileUpdate}
                      variant="outline"
                      size="sm"
                      className="rounded-lg"
                    >
                      <Upload className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Name</Label>
                <Input
                  data-testid="profile-name-input"
                  placeholder="Your name"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  onBlur={handleProfileUpdate}
                  className="rounded-lg text-lg font-semibold"
                />
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Bio</Label>
                <Textarea
                  data-testid="profile-bio-input"
                  placeholder="Tell your story..."
                  value={profileData.bio}
                  onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                  onBlur={handleProfileUpdate}
                  rows={3}
                  className="rounded-lg"
                />
              </div>

              {/* Social Links */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Social Links</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 text-center">💻</span>
                    <Input placeholder="Website URL" className="rounded-lg" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 text-center">📷</span>
                    <Input placeholder="Instagram URL" className="rounded-lg" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 text-center">✖️</span>
                    <Input placeholder="Twitter/X URL" className="rounded-lg" />
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full rounded-lg">
                  + Add Social
                </Button>
              </div>
            </div>

            {/* Blocks Section */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
                  Blocks
                </h2>
                <Button
                  data-testid="add-block-btn"
                  onClick={() => {
                    setEditingBlock(null);
                    resetBlockForm();
                    setShowBlockDialog(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full"
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Block
                </Button>
              </div>

              {/* Blocks List */}
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={blocks.map(b => b.block_id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {blocks.map((block) => (
                      <SortableBlockItem
                        key={block.block_id}
                        block={block}
                        onEdit={() => openEditDialog(block)}
                        onDelete={() => handleDeleteBlock(block.block_id)}
                        onToggle={() => handleToggleActive(block)}
                        BlockIcon={BlockIcon}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              {blocks.length === 0 && (
                <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                    <Plus className="w-8 h-8 text-indigo-600" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Space Grotesk' }}>
                    No blocks yet
                  </h3>
                  <p className="text-slate-600 mb-4">
                    Create your first block to get started
                  </p>
                  <Button
                    onClick={() => setShowBlockDialog(true)}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    Create First Block
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Preview */}
        <div className="w-96 bg-white border-l border-slate-200 p-8 overflow-auto flex items-start justify-center pt-16">
          <MobilePreview user={{ ...user, ...profileData }} blocks={blocks} theme={theme} />
        </div>
      </div>

      {/* Right Panel - Enhanced Style Settings */}
      <StylePanelEnhanced theme={theme} onThemeUpdate={handleThemeUpdate} />

      {/* Block Dialog */}
      <Dialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <DialogContent data-testid="block-dialog" className="sm:max-w-3xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'Space Grotesk' }} className="text-2xl text-center">
              {editingBlock ? 'Edit Block' : 'New Block'}
            </DialogTitle>
            {!editingBlock && !blockForm.title && (
              <DialogDescription className="text-center">
                Choose a block type to add to your profile
              </DialogDescription>
            )}
          </DialogHeader>

          {!editingBlock && !blockForm.title ? (
            <div className="grid grid-cols-3 gap-4 py-4">
              {[
                { type: 'link', icon: <LinkIcon className="w-8 h-8" />, title: 'URL Button', desc: 'Opens a web page to the specified URL.' },
                { type: 'social', icon: <Share2 className="w-8 h-8" />, title: 'Email Button', desc: 'Opens an email to the specified address.' },
                { type: 'text', icon: <Type className="w-8 h-8" />, title: 'Text', desc: 'Tell your page\'s story with a text section.' },
                { type: 'image', icon: <ImageIcon className="w-8 h-8" />, title: 'Image Button', desc: 'Opens an uploaded image in a lightbox.' },
                { type: 'video', icon: <Video className="w-8 h-8" />, title: 'Video', desc: 'Embed YouTube, Vimeo, and more...' }
              ].map((blockType) => (
                <button
                  key={blockType.type}
                  onClick={() => setBlockForm({ ...blockForm, type: blockType.type, title: ' ' })}
                  className="flex flex-col items-center justify-center p-6 border-2 border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all text-center space-y-3"
                  data-testid={`block-type-${blockType.type}`}
                >
                  <div className="text-slate-600">{blockType.icon}</div>
                  <h3 className="font-semibold text-sm">{blockType.title}</h3>
                  <p className="text-xs text-slate-500">{blockType.desc}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {editingBlock && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Block Type</Label>
                  <div className="px-4 py-2 bg-slate-100 rounded-lg">
                    <span className="capitalize font-medium">{blockForm.type}</span>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Title</Label>
                <Input
                  data-testid="block-title-input"
                  placeholder="Enter title"
                  value={blockForm.title}
                  onChange={(e) => setBlockForm({ ...blockForm, title: e.target.value })}
                  className="rounded-lg"
                />
              </div>

              {(blockForm.type === 'link' || blockForm.type === 'video' || blockForm.type === 'social') && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">URL</Label>
                  <Input
                    data-testid="block-url-input"
                    placeholder="https://example.com"
                    value={blockForm.url}
                    onChange={(e) => setBlockForm({ ...blockForm, url: e.target.value })}
                    className="rounded-lg"
                  />
                </div>
              )}

              {blockForm.type === 'text' && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Content</Label>
                  <Textarea
                    data-testid="block-content-input"
                    placeholder="Enter your text content"
                    value={blockForm.content}
                    onChange={(e) => setBlockForm({ ...blockForm, content: e.target.value })}
                    rows={4}
                    className="rounded-lg"
                  />
                </div>
              )}

              {blockForm.type === 'image' && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Image URL</Label>
                  <Input
                    data-testid="block-image-input"
                    placeholder="https://example.com/image.jpg"
                    value={blockForm.url}
                    onChange={(e) => setBlockForm({ ...blockForm, url: e.target.value })}
                    className="rounded-lg"
                  />
                </div>
              )}

              <DialogFooter className="mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowBlockDialog(false);
                    setEditingBlock(null);
                    resetBlockForm();
                  }}
                  className="rounded-full"
                >
                  Cancel
                </Button>
                <Button
                  data-testid="save-block-btn"
                  onClick={editingBlock ? handleUpdateBlock : handleCreateBlock}
                  className="bg-indigo-600 hover:bg-indigo-700 rounded-full"
                >
                  {editingBlock ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </EditorLayout>
  );
}

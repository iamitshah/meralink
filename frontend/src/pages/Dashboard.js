import { useState, useEffect } from 'react';
import { motion, Reorder } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, GripVertical, Eye, EyeOff, Trash2, Edit2, Link as LinkIcon, Type, Image as ImageIcon, Video, Share2, FolderPlus, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [folders, setFolders] = useState([]);
  const [openFolders, setOpenFolders] = useState(new Set());
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [blockForm, setBlockForm] = useState({
    type: 'link',
    title: '',
    content: '',
    url: '',
    folder_id: null,
    thumbnail: ''
  });
  const [folderName, setFolderName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, blocksRes, foldersRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/auth/me`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/blocks`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/folders`, { withCredentials: true })
      ]);

      setUser(userRes.data);
      setBlocks(blocksRes.data);
      setFolders(foldersRes.data);
      
      const openSet = new Set();
      foldersRes.data.forEach(f => {
        if (f.is_open) openSet.add(f.folder_id);
      });
      setOpenFolders(openSet);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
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
      toast.success('Block created successfully!');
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
      toast.success('Block updated successfully!');
    } catch (error) {
      toast.error('Failed to update block');
    }
  };

  const handleDeleteBlock = async (blockId) => {
    if (!window.confirm('Are you sure you want to delete this block?')) return;
    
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

  const handleReorder = async (newOrder) => {
    setBlocks(newOrder);
    
    try {
      const reorderData = newOrder.map((block, index) => ({
        block_id: block.block_id,
        order: index
      }));
      await axios.post(`${BACKEND_URL}/api/blocks/reorder`, reorderData, { withCredentials: true });
    } catch (error) {
      toast.error('Failed to reorder blocks');
      fetchData();
    }
  };

  const handleCreateFolder = async () => {
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/folders`,
        { name: folderName },
        { withCredentials: true }
      );
      setFolders([...folders, response.data]);
      setShowFolderDialog(false);
      setFolderName('');
      toast.success('Folder created!');
    } catch (error) {
      toast.error('Failed to create folder');
    }
  };

  const handleToggleFolder = async (folderId) => {
    const isOpen = openFolders.has(folderId);
    const newOpenFolders = new Set(openFolders);
    
    if (isOpen) {
      newOpenFolders.delete(folderId);
    } else {
      newOpenFolders.add(folderId);
    }
    
    setOpenFolders(newOpenFolders);
    
    try {
      await axios.put(
        `${BACKEND_URL}/api/folders/${folderId}`,
        { is_open: !isOpen },
        { withCredentials: true }
      );
    } catch (error) {
      console.error('Failed to update folder state');
    }
  };

  const resetBlockForm = () => {
    setBlockForm({
      type: 'link',
      title: '',
      content: '',
      url: '',
      folder_id: null,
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
      folder_id: block.folder_id,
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

  const ungroupedBlocks = blocks.filter(b => !b.folder_id);
  const groupedBlocks = folders.map(folder => ({
    ...folder,
    blocks: blocks.filter(b => b.folder_id === folder.folder_id)
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user?.username) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <Card className="p-8 text-center space-y-4">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk' }}>
              Claim your username first
            </h2>
            <p className="text-muted-foreground">
              You need to claim a username before you can start adding blocks.
            </p>
            <Button onClick={() => navigate('/settings')}>
              Go to Settings
            </Button>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold" style={{ fontFamily: 'Space Grotesk' }}>
              Your Blocks
            </h1>
            <p className="text-muted-foreground mt-1">
              View your profile at: <a href={`/${user.username}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">meralink.com/{user.username}</a>
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              data-testid="create-folder-btn"
              onClick={() => setShowFolderDialog(true)}
              variant="outline"
            >
              <FolderPlus className="w-4 h-4 mr-2" />
              New Folder
            </Button>
            <Button
              data-testid="create-block-btn"
              onClick={() => {
                setEditingBlock(null);
                resetBlockForm();
                setShowBlockDialog(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Block
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          {groupedBlocks.map(folder => (
            <div key={folder.folder_id} className="border border-border/40 rounded-2xl p-6 space-y-4">
              <button
                onClick={() => handleToggleFolder(folder.folder_id)}
                className="flex items-center gap-2 w-full text-left hover:text-accent transition-colors"
                data-testid={`folder-toggle-${folder.folder_id}`}
              >
                {openFolders.has(folder.folder_id) ? (
                  <ChevronDown className="w-5 h-5" />
                ) : (
                  <ChevronRight className="w-5 h-5" />
                )}
                <h3 className="text-xl font-semibold" style={{ fontFamily: 'Space Grotesk' }}>
                  {folder.name}
                </h3>
                <span className="text-sm text-muted-foreground">({folder.blocks.length})</span>
              </button>

              {openFolders.has(folder.folder_id) && (
                <Reorder.Group axis="y" values={folder.blocks} onReorder={(newOrder) => {
                  const otherBlocks = blocks.filter(b => b.folder_id !== folder.folder_id);
                  handleReorder([...otherBlocks, ...newOrder]);
                }} className="space-y-3">
                  {folder.blocks.map(block => (
                    <Reorder.Item key={block.block_id} value={block} className="list-none">
                      <motion.div
                        layout
                        className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border/40 hover:shadow-md transition-shadow"
                      >
                        <div className="cursor-grab active:cursor-grabbing" data-testid={`drag-handle-${block.block_id}`}>
                          <GripVertical className="w-5 h-5 text-muted-foreground" />
                        </div>
                        
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <BlockIcon type={block.type} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{block.title || 'Untitled'}</h4>
                          {block.url && (
                            <p className="text-sm text-muted-foreground truncate">{block.url}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            data-testid={`toggle-visibility-${block.block_id}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleActive(block)}
                          >
                            {block.is_active ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                          <Button
                            data-testid={`edit-block-${block.block_id}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(block)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            data-testid={`delete-block-${block.block_id}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteBlock(block.block_id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </motion.div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}
            </div>
          ))}

          {ungroupedBlocks.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Space Grotesk' }}>Ungrouped Blocks</h3>
              <Reorder.Group axis="y" values={ungroupedBlocks} onReorder={handleReorder} className="space-y-3">
                {ungroupedBlocks.map(block => (
                  <Reorder.Item key={block.block_id} value={block} className="list-none">
                    <motion.div
                      layout
                      className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border/40 hover:shadow-md transition-shadow"
                    >
                      <div className="cursor-grab active:cursor-grabbing">
                        <GripVertical className="w-5 h-5 text-muted-foreground" />
                      </div>
                      
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <BlockIcon type={block.type} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{block.title || 'Untitled'}</h4>
                        {block.url && (
                          <p className="text-sm text-muted-foreground truncate">{block.url}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(block)}
                        >
                          {block.is_active ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-muted-foreground" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(block)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteBlock(block.block_id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </motion.div>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            </div>
          )}

          {blocks.length === 0 && (
            <Card className="p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                <Plus className="w-8 h-8 text-accent" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Space Grotesk' }}>
                  No blocks yet
                </h3>
                <p className="text-muted-foreground">
                  Create your first block to get started with your MeraLink page.
                </p>
              </div>
              <Button onClick={() => setShowBlockDialog(true)}>
                Create Your First Block
              </Button>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <DialogContent data-testid="block-dialog">
          <DialogHeader>
            <DialogTitle>{editingBlock ? 'Edit Block' : 'Create New Block'}</DialogTitle>
            <DialogDescription>
              {editingBlock ? 'Update your block details' : 'Add a new block to your profile'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Block Type</Label>
              <Select
                data-testid="block-type-select"
                value={blockForm.type}
                onValueChange={(value) => setBlockForm({ ...blockForm, type: value })}
                disabled={!!editingBlock}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="link">Link</SelectItem>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                data-testid="block-title-input"
                placeholder="Enter title"
                value={blockForm.title}
                onChange={(e) => setBlockForm({ ...blockForm, title: e.target.value })}
              />
            </div>

            {(blockForm.type === 'link' || blockForm.type === 'video' || blockForm.type === 'social') && (
              <div className="space-y-2">
                <Label>URL</Label>
                <Input
                  data-testid="block-url-input"
                  placeholder="https://example.com"
                  value={blockForm.url}
                  onChange={(e) => setBlockForm({ ...blockForm, url: e.target.value })}
                />
              </div>
            )}

            {blockForm.type === 'text' && (
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea
                  data-testid="block-content-input"
                  placeholder="Enter your text content"
                  value={blockForm.content}
                  onChange={(e) => setBlockForm({ ...blockForm, content: e.target.value })}
                  rows={4}
                />
              </div>
            )}

            {blockForm.type === 'image' && (
              <div className="space-y-2">
                <Label>Image URL</Label>
                <Input
                  data-testid="block-image-input"
                  placeholder="https://example.com/image.jpg"
                  value={blockForm.url}
                  onChange={(e) => setBlockForm({ ...blockForm, url: e.target.value })}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Folder (Optional)</Label>
              <Select
                data-testid="block-folder-select"
                value={blockForm.folder_id || 'none'}
                onValueChange={(value) => setBlockForm({ ...blockForm, folder_id: value === 'none' ? null : value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Folder</SelectItem>
                  {folders.map(folder => (
                    <SelectItem key={folder.folder_id} value={folder.folder_id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowBlockDialog(false);
              setEditingBlock(null);
              resetBlockForm();
            }}>
              Cancel
            </Button>
            <Button
              data-testid="save-block-btn"
              onClick={editingBlock ? handleUpdateBlock : handleCreateBlock}
            >
              {editingBlock ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showFolderDialog} onOpenChange={setShowFolderDialog}>
        <DialogContent data-testid="folder-dialog">
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
            <DialogDescription>
              Organize your blocks with folders
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Folder Name</Label>
              <Input
                data-testid="folder-name-input"
                placeholder="Enter folder name"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowFolderDialog(false);
              setFolderName('');
            }}>
              Cancel
            </Button>
            <Button
              data-testid="save-folder-btn"
              onClick={handleCreateFolder}
              disabled={!folderName.trim()}
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ExternalLink } from 'lucide-react';

export default function MobilePreview({ user, blocks, theme }) {
  const getButtonStyle = () => {
    const borderRadius =
      theme?.button_style === 'rounded'
        ? '12px'
        : theme?.button_style === 'pill'
        ? '9999px'
        : '4px';
    
    return {
      backgroundColor: theme?.button_color || '#4F46E5',
      color: theme?.button_text_color || '#FFFFFF',
      borderRadius
    };
  };

  return (
    <div className="sticky top-8">
      {/* Phone Frame */}
      <div
        className="w-[320px] h-[640px] bg-slate-800 rounded-[2.5rem] border-[12px] border-slate-800 shadow-2xl overflow-hidden"
        data-testid="mobile-preview"
      >
        <div
          className="w-full h-full overflow-auto"
          style={{
            backgroundColor: theme?.background_color || '#FFFFFF',
            color: theme?.text_color || '#0A0A0A',
            fontFamily: theme?.font_family || 'DM Sans'
          }}
        >
          <div className="p-6 space-y-6">
            {/* Profile Header */}
            <div className="text-center space-y-3">
              <Avatar className="w-20 h-20 mx-auto border-4" style={{ borderColor: theme?.button_color }}>
                <AvatarImage src={user?.picture} alt={user?.name} />
                <AvatarFallback style={{ backgroundColor: theme?.button_color, color: theme?.button_text_color }}>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div>
                <h2 className="text-xl font-bold" style={{ fontFamily: 'Space Grotesk' }}>
                  {user?.name}
                </h2>
                {user?.bio && (
                  <p className="text-sm opacity-80 mt-1">{user.bio}</p>
                )}
              </div>
            </div>

            {/* Blocks */}
            <div className="space-y-3">
              {blocks.filter(b => b.is_active).map((block, index) => (
                <BlockPreview key={block.block_id} block={block} style={getButtonStyle()} index={index} />
              ))}
            </div>

            {blocks.filter(b => b.is_active).length === 0 && (
              <div className="text-center py-8 opacity-60 text-sm">
                Add blocks to see them here
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BlockPreview({ block, style }) {
  if (block.type === 'text') {
    return (
      <div
        className="p-4 rounded-xl"
        style={{
          backgroundColor: `${style.backgroundColor}15`,
          border: `1px solid ${style.backgroundColor}30`
        }}
      >
        {block.title && <h3 className="font-semibold text-sm mb-1">{block.title}</h3>}
        {block.content && <p className="text-xs opacity-80">{block.content}</p>}
      </div>
    );
  }

  if (block.type === 'image') {
    return (
      <div className="overflow-hidden rounded-xl">
        {block.url && (
          <img src={block.url} alt={block.title || 'Image'} className="w-full h-auto" />
        )}
        {block.title && (
          <div className="p-3 text-xs font-semibold" style={{ backgroundColor: `${style.backgroundColor}15` }}>
            {block.title}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      className="w-full p-4 rounded-xl font-medium text-sm transition-transform hover:scale-105 flex items-center justify-between"
      style={style}
    >
      <span>{block.title || 'Link'}</span>
      <ExternalLink className="w-4 h-4" />
    </button>
  );
}
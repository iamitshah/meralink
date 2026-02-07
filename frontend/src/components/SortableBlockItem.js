import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';

export default function SortableBlockItem({ block, onEdit, onDelete, onToggle, BlockIcon }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.block_id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 hover:border-indigo-300 hover:shadow-md transition-all ${
        isDragging ? 'shadow-2xl scale-105 rotate-1 z-50' : ''
      } ${!block.is_active ? 'opacity-60' : ''}`}
      data-testid={`block-item-${block.block_id}`}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600"
        data-testid={`drag-handle-${block.block_id}`}
      >
        <GripVertical className="w-5 h-5" />
      </div>

      {/* Block Icon */}
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600">
        <BlockIcon type={block.type} />
      </div>

      {/* Block Content */}
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-slate-900 truncate">{block.title || 'Untitled'}</h4>
        {block.url && (
          <p className="text-xs text-slate-500 truncate mt-0.5">{block.url}</p>
        )}
        {block.type === 'text' && block.content && (
          <p className="text-xs text-slate-500 truncate mt-0.5">{block.content}</p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <Button
          data-testid={`toggle-visibility-${block.block_id}`}
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="h-8 w-8 p-0 hover:bg-slate-100"
        >
          {block.is_active ? (
            <Eye className="w-4 h-4 text-slate-600" />
          ) : (
            <EyeOff className="w-4 h-4 text-slate-400" />
          )}
        </Button>
        <Button
          data-testid={`edit-block-${block.block_id}`}
          variant="ghost"
          size="sm"
          onClick={onEdit}
          className="h-8 w-8 p-0 hover:bg-slate-100"
        >
          <Edit2 className="w-4 h-4 text-slate-600" />
        </Button>
        <Button
          data-testid={`delete-block-${block.block_id}`}
          variant="ghost"
          size="sm"
          onClick={onDelete}
          className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
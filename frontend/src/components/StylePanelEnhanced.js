import { useState, useEffect } from 'react';
import { Palette, Type, Image as ImageIcon, Square } from 'lucide-react';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { HexColorPicker } from 'react-colorful';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

export default function StylePanelEnhanced({ theme, onThemeUpdate }) {
  const [activeColorPicker, setActiveColorPicker] = useState(null);
  const [tempTheme, setTempTheme] = useState({
    background_color: '#FFFFFF',
    text_color: '#0A0A0A',
    button_color: '#4F46E5',
    button_text_color: '#FFFFFF',
    font_family: 'DM Sans',
    button_style: 'rounded',
    profile_shadow: 20,
    profile_border: 4,
    profile_border_color: '#4F46E5',
    card_shadow: true,
    card_corner: 12,
    ...theme
  });

  useEffect(() => {
    if (theme) {
      setTempTheme(prev => ({ ...prev, ...theme }));
    }
  }, [theme]);

  const handleChange = (key, value) => {
    setTempTheme({ ...tempTheme, [key]: value });
  };

  const handleSave = () => {
    onThemeUpdate(tempTheme);
  };

  const ColorPickerButton = ({ label, colorKey, testId }) => {
    const color = tempTheme[colorKey] || '#FFFFFF';
    return (
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-slate-600">{label}</Label>
        <div className="relative">
          <button
            data-testid={testId}
            onClick={() => setActiveColorPicker(activeColorPicker === colorKey ? null : colorKey)}
            className="w-full h-10 rounded-lg border-2 border-slate-200 flex items-center gap-3 px-3 hover:border-indigo-400 transition-colors"
          >
            <div
              className="w-6 h-6 rounded border-2 border-slate-300"
              style={{ backgroundColor: color }}
            />
            <span className="font-mono text-xs text-slate-600">{color}</span>
          </button>
          {activeColorPicker === colorKey && (
            <div className="absolute top-12 left-0 z-50 p-4 bg-white rounded-xl border-2 border-slate-200 shadow-xl">
              <HexColorPicker color={color} onChange={(c) => handleChange(colorKey, c)} />
              <Button
                onClick={() => setActiveColorPicker(null)}
                className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700"
                size="sm"
              >
                Done
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-96 bg-white border-l-2 border-slate-200 fixed right-0 top-0 h-full overflow-auto">
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
            General Styles
          </h2>
          <p className="text-xs text-slate-500 mt-1">Customize your profile appearance</p>
        </div>

        <div className="space-y-6">
          {/* Primary Colors */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Primary Colors</h3>
            <ColorPickerButton
              label="Primary Text Color"
              colorKey="text_color"
              testId="text-color-picker"
            />
            <ColorPickerButton
              label="Primary Background"
              colorKey="background_color"
              testId="bg-color-picker"
            />
          </div>

          {/* Button Colors */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Button Colors</h3>
            <ColorPickerButton
              label="Button Color"
              colorKey="button_color"
              testId="button-color-picker"
            />
            <ColorPickerButton
              label="Button Text Color"
              colorKey="button_text_color"
              testId="button-text-color-picker"
            />
          </div>

          {/* Shadow Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Shadow Settings</h3>
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-slate-600">Soft Shadow</Label>
              <Switch
                checked={tempTheme.card_shadow || false}
                onCheckedChange={(checked) => handleChange('card_shadow', checked)}
              />
            </div>
          </div>
        </div>

        <Accordion type="multiple" defaultValue={['header', 'typography', 'card']} className="space-y-4">
          {/* Header Styles */}
          <AccordionItem value="header" className="border border-slate-200 rounded-xl px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-indigo-600" />
                <span className="font-semibold text-sm">Header Styles</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Profile Picture Shadow</Label>
                <Slider
                  value={[tempTheme.profile_shadow || 20]}
                  onValueChange={([value]) => handleChange('profile_shadow', value)}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <span className="text-xs text-slate-500">{tempTheme.profile_shadow || 20}px</span>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Profile Picture Border</Label>
                <Slider
                  value={[tempTheme.profile_border || 4]}
                  onValueChange={([value]) => handleChange('profile_border', value)}
                  max={20}
                  step={1}
                  className="w-full"
                />
                <span className="text-xs text-slate-500">{tempTheme.profile_border || 4}px</span>
              </div>

              <ColorPickerButton
                label="Profile Picture Border Color"
                colorKey="profile_border_color"
                testId="profile-border-color-picker"
              />

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Social Icon Size</Label>
                <Slider
                  value={[tempTheme.social_icon_size || 40]}
                  onValueChange={([value]) => handleChange('social_icon_size', value)}
                  max={60}
                  min={30}
                  step={2}
                  className="w-full"
                />
                <span className="text-xs text-slate-500">{tempTheme.social_icon_size || 40}px</span>
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-slate-600">Collapse Long Bio</Label>
                <Switch
                  checked={tempTheme.collapse_bio || false}
                  onCheckedChange={(checked) => handleChange('collapse_bio', checked)}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Typography */}
          <AccordionItem value="typography" className="border border-slate-200 rounded-xl px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-indigo-600" />
                <span className="font-semibold text-sm">Typography</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Font Family</Label>
                <Select
                  data-testid="font-family-select"
                  value={tempTheme.font_family || 'DM Sans'}
                  onValueChange={(value) => handleChange('font_family', value)}
                >
                  <SelectTrigger className="rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DM Sans">DM Sans</SelectItem>
                    <SelectItem value="Space Grotesk">Space Grotesk</SelectItem>
                    <SelectItem value="Inter">Inter</SelectItem>
                    <SelectItem value="Poppins">Poppins</SelectItem>
                    <SelectItem value="Roboto">Roboto</SelectItem>
                    <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                    <SelectItem value="Montserrat">Montserrat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Card Styles */}
          <AccordionItem value="card" className="border border-slate-200 rounded-xl px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <Square className="w-4 h-4 text-indigo-600" />
                <span className="font-semibold text-sm">Card Styles</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Button Style</Label>
                <Select
                  data-testid="button-style-select"
                  value={tempTheme.button_style || 'rounded'}
                  onValueChange={(value) => handleChange('button_style', value)}
                >
                  <SelectTrigger className="rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rounded">Rounded (12px)</SelectItem>
                    <SelectItem value="sharp">Sharp (4px)</SelectItem>
                    <SelectItem value="pill">Pill (Full)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Card Corner Radius</Label>
                <Slider
                  value={[tempTheme.card_corner || 12]}
                  onValueChange={([value]) => handleChange('card_corner', value)}
                  max={50}
                  step={1}
                  className="w-full"
                />
                <span className="text-xs text-slate-500">{tempTheme.card_corner || 12}px</span>
              </div>

              {/* Card Shape Options */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Card Shape</Label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { value: 'rounded', icon: '▢', label: 'Rounded' },
                    { value: 'sharp', icon: '□', label: 'Sharp' },
                    { value: 'pill', icon: '⬭', label: 'Pill' },
                    { value: 'custom', icon: '◇', label: 'Custom' }
                  ].map((shape) => (
                    <button
                      key={shape.value}
                      onClick={() => handleChange('button_style', shape.value)}
                      className={`p-3 border-2 rounded-lg transition-all ${
                        tempTheme.button_style === shape.value
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      title={shape.label}
                    >
                      <span className="text-2xl">{shape.icon}</span>
                    </button>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Button
          data-testid="save-theme-btn"
          onClick={handleSave}
          className="w-full bg-indigo-600 hover:bg-indigo-700 rounded-full py-6 text-lg font-semibold"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Palette, Type } from 'lucide-react';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { HexColorPicker } from 'react-colorful';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

export default function StylePanel({ theme, onThemeUpdate }) {
  const [activeColorPicker, setActiveColorPicker] = useState(null);
  const [tempTheme, setTempTheme] = useState(theme || {});

  useEffect(() => {
    if (theme) {
      setTempTheme(theme);
    }
  }, [theme]);

  const handleColorChange = (key, color) => {
    setTempTheme({ ...tempTheme, [key]: color });
  };

  const handleSave = () => {
    onThemeUpdate(tempTheme);
  };

  const ColorPickerButton = ({ label, colorKey, testId }) => {
    const color = tempTheme[colorKey] || '#FFFFFF';
    return (
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</Label>
        <div className="relative">
          <button
            data-testid={testId}
            onClick={() => setActiveColorPicker(activeColorPicker === colorKey ? null : colorKey)}
            className="w-full h-10 rounded-lg border border-slate-300 flex items-center gap-3 px-3 hover:border-indigo-400 transition-colors"
          >
            <div
              className="w-6 h-6 rounded border border-slate-200"
              style={{ backgroundColor: color }}
            />
            <span className="font-mono text-xs text-slate-600">{color}</span>
          </button>
          {activeColorPicker === colorKey && (
            <div className="absolute top-12 left-0 z-50 p-4 bg-white rounded-xl border border-slate-200 shadow-xl">
              <HexColorPicker color={color} onChange={(c) => handleColorChange(colorKey, c)} />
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
    <div className="w-80 bg-white border-l border-slate-200 fixed right-0 top-0 h-full overflow-auto">
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
            Style Settings
          </h2>
          <p className="text-xs text-slate-500 mt-1">Customize your profile appearance</p>
        </div>

        <Accordion type="single" collapsible defaultValue="colors" className="space-y-4">
          <AccordionItem value="colors" className="border border-slate-200 rounded-xl px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-600" />
                <span className="font-semibold text-sm">Colors</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              <ColorPickerButton
                label="Background"
                colorKey="background_color"
                testId="bg-color-picker"
              />
              <ColorPickerButton
                label="Text Color"
                colorKey="text_color"
                testId="text-color-picker"
              />
              <ColorPickerButton
                label="Button Color"
                colorKey="button_color"
                testId="button-color-picker"
              />
              <ColorPickerButton
                label="Button Text"
                colorKey="button_text_color"
                testId="button-text-color-picker"
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="typography" className="border border-slate-200 rounded-xl px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-indigo-600" />
                <span className="font-semibold text-sm">Typography</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Font Family</Label>
                <Select
                  data-testid="font-family-select"
                  value={tempTheme.font_family || 'DM Sans'}
                  onValueChange={(value) => setTempTheme({ ...tempTheme, font_family: value })}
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
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Button Style</Label>
                <Select
                  data-testid="button-style-select"
                  value={tempTheme.button_style || 'rounded'}
                  onValueChange={(value) => setTempTheme({ ...tempTheme, button_style: value })}
                >
                  <SelectTrigger className="rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rounded">Rounded</SelectItem>
                    <SelectItem value="sharp">Sharp</SelectItem>
                    <SelectItem value="pill">Pill</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Button
          data-testid="save-theme-btn"
          onClick={handleSave}
          className="w-full bg-indigo-600 hover:bg-indigo-700 rounded-full"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
}
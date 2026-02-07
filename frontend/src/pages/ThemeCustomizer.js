import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Palette, Type, Square } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { HexColorPicker } from 'react-colorful';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function ThemeCustomizer() {
  const [theme, setTheme] = useState(null);
  const [tempTheme, setTempTheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeColorPicker, setActiveColorPicker] = useState(null);

  useEffect(() => {
    fetchTheme();
  }, []);

  const fetchTheme = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/theme`, { withCredentials: true });
      setTheme(response.data);
      setTempTheme(response.data);
    } catch (error) {
      console.error('Failed to fetch theme:', error);
      toast.error('Failed to load theme');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTheme = async () => {
    try {
      const response = await axios.put(
        `${BACKEND_URL}/api/theme`,
        {
          background_color: tempTheme.background_color,
          text_color: tempTheme.text_color,
          button_color: tempTheme.button_color,
          button_text_color: tempTheme.button_text_color,
          font_family: tempTheme.font_family,
          button_style: tempTheme.button_style,
          background_type: tempTheme.background_type,
          background_value: tempTheme.background_value
        },
        { withCredentials: true }
      );
      setTheme(response.data);
      toast.success('Theme updated successfully!');
    } catch (error) {
      toast.error('Failed to update theme');
    }
  };

  const ColorPickerButton = ({ label, color, onChange, testId }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="relative">
        <button
          data-testid={testId}
          onClick={() => setActiveColorPicker(activeColorPicker === label ? null : label)}
          className="w-full h-12 rounded-xl border-2 border-border flex items-center gap-3 px-4 hover:border-accent transition-colors"
        >
          <div
            className="w-8 h-8 rounded-lg border border-border"
            style={{ backgroundColor: color }}
          />
          <span className="font-mono text-sm">{color}</span>
        </button>
        {activeColorPicker === label && (
          <div className="absolute top-14 left-0 z-50 p-4 bg-card rounded-xl border border-border shadow-xl">
            <HexColorPicker color={color} onChange={onChange} />
            <Button
              onClick={() => setActiveColorPicker(null)}
              className="w-full mt-3"
              size="sm"
            >
              Done
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Space Grotesk' }}>Theme Customizer</h1>
          <p className="text-muted-foreground mt-1">Customize the look and feel of your profile</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Colors
                </CardTitle>
                <CardDescription>Customize your color palette</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ColorPickerButton
                  testId="bg-color-picker"
                  label="Background Color"
                  color={tempTheme?.background_color}
                  onChange={(color) => setTempTheme({ ...tempTheme, background_color: color })}
                />

                <ColorPickerButton
                  testId="text-color-picker"
                  label="Text Color"
                  color={tempTheme?.text_color}
                  onChange={(color) => setTempTheme({ ...tempTheme, text_color: color })}
                />

                <ColorPickerButton
                  testId="button-color-picker"
                  label="Button Color"
                  color={tempTheme?.button_color}
                  onChange={(color) => setTempTheme({ ...tempTheme, button_color: color })}
                />

                <ColorPickerButton
                  testId="button-text-color-picker"
                  label="Button Text Color"
                  color={tempTheme?.button_text_color}
                  onChange={(color) => setTempTheme({ ...tempTheme, button_text_color: color })}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="w-5 h-5" />
                  Typography
                </CardTitle>
                <CardDescription>Choose your font style</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Font Family</Label>
                  <Select
                    data-testid="font-family-select"
                    value={tempTheme?.font_family}
                    onValueChange={(value) => setTempTheme({ ...tempTheme, font_family: value })}
                  >
                    <SelectTrigger>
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
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Square className="w-5 h-5" />
                  Button Style
                </CardTitle>
                <CardDescription>Choose button appearance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Button Style</Label>
                  <Select
                    data-testid="button-style-select"
                    value={tempTheme?.button_style}
                    onValueChange={(value) => setTempTheme({ ...tempTheme, button_style: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rounded">Rounded</SelectItem>
                      <SelectItem value="sharp">Sharp</SelectItem>
                      <SelectItem value="pill">Pill</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Button
              data-testid="save-theme-btn"
              onClick={handleSaveTheme}
              className="w-full"
              size="lg"
            >
              Save Theme
            </Button>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
                <CardDescription>See how your theme looks</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className="p-8 rounded-2xl space-y-6 min-h-[500px]"
                  style={{
                    backgroundColor: tempTheme?.background_color,
                    color: tempTheme?.text_color,
                    fontFamily: tempTheme?.font_family
                  }}
                  data-testid="theme-preview"
                >
                  <div className="text-center space-y-4">
                    <div
                      className="w-24 h-24 rounded-full mx-auto"
                      style={{ backgroundColor: tempTheme?.button_color }}
                    />
                    <h2 className="text-2xl font-bold">Your Name</h2>
                    <p className="text-sm opacity-75">Your bio goes here</p>
                  </div>

                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <button
                        key={i}
                        className="w-full p-4 transition-transform hover:scale-105"
                        style={{
                          backgroundColor: tempTheme?.button_color,
                          color: tempTheme?.button_text_color,
                          borderRadius:
                            tempTheme?.button_style === 'rounded'
                              ? '12px'
                              : tempTheme?.button_style === 'pill'
                              ? '9999px'
                              : '4px'
                        }}
                      >
                        Sample Link {i}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
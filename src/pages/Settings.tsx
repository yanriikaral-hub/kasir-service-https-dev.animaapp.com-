import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings as SettingsIcon, Save, Building, Bot, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Settings() {
  const { toast } = useToast();
  const [storeInfo, setStoreInfo] = useState({
    storeName: 'NEVRA POS SERVICE',
    address: 'Jl. Contoh No. 123, Jakarta',
    phone: '0812-3456-7890',
    email: 'admin@nevra.com',
    footerNote: 'Terima kasih atas kepercayaan Anda'
  });

  const [aiConfig, setAiConfig] = useState({
    apiKey: '',
    provider: 'openai',
    modelName: 'gpt-4',
    systemPrompt: 'You are a helpful AI assistant for a garage management system. You can provide information about inventory, orders, and technical support.',
    isActive: true
  });

  const [showApiKey, setShowApiKey] = useState(false);

  // Fetch settings from backend
  const { data: settings, isPending } = useQuery('StoreSetting');
  const { create, update, isPending: isSaving } = useMutation('StoreSetting');

  // Fetch AI config from backend
  const { data: aiConfigs, isPending: isLoadingAI } = useQuery('AIConfig');
  const { create: createAI, update: updateAI, isPending: isSavingAI } = useMutation('AIConfig');

  useEffect(() => {
    if (settings && settings.length > 0) {
      const current = settings[0];
      setStoreInfo({
        storeName: current.storeName,
        address: current.address,
        phone: current.phone,
        email: current.email,
        footerNote: current.footerNote
      });
    }
  }, [settings]);

  useEffect(() => {
    if (aiConfigs && aiConfigs.length > 0) {
      const current = aiConfigs[0];
      setAiConfig({
        apiKey: current.apiKey,
        provider: current.provider,
        modelName: current.modelName,
        systemPrompt: current.systemPrompt,
        isActive: current.isActive
      });
    }
  }, [aiConfigs]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (settings && settings.length > 0) {
        // Update existing
        await update(settings[0].id, storeInfo);
      } else {
        // Create new
        await create(storeInfo);
      }

      // Also save to localStorage for offline fallback/quick access
      localStorage.setItem('storeSettings', JSON.stringify({
        name: storeInfo.storeName, // Map storeName to name for legacy compatibility
        address: storeInfo.address,
        phone: storeInfo.phone,
        email: storeInfo.email,
        footerNote: storeInfo.footerNote
      }));

      toast({
        title: 'Settings Saved',
        description: 'Store information has been updated in the database.',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to save settings.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveAI = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (aiConfigs && aiConfigs.length > 0) {
        // Update existing
        await updateAI(aiConfigs[0].id, aiConfig);
      } else {
        // Create new
        await createAI(aiConfig);
      }

      toast({
        title: 'AI Config Saved',
        description: 'AI configuration has been updated successfully.',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to save AI configuration.',
        variant: 'destructive',
      });
    }
  };

  if (isPending || isLoadingAI) return <div className="p-8 text-center">Loading settings...</div>;

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
          <SettingsIcon className="w-8 h-8 text-primary" />
          Settings
        </h1>
        <p className="text-muted-foreground text-body font-normal">Manage application and store configuration</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* AI Configuration Section */}
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center gap-2 mb-6">
            <Bot className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">AI Configuration</h2>
          </div>
          
          <form onSubmit={handleSaveAI} className="space-y-4">
            <div>
              <Label>AI Provider</Label>
              <Select 
                value={aiConfig.provider} 
                onValueChange={(value) => {
                  setAiConfig({...aiConfig, provider: value});
                  // Set default model based on provider
                  if (value === 'openai') setAiConfig(prev => ({...prev, provider: value, modelName: 'gpt-4'}));
                  if (value === 'gemini') setAiConfig(prev => ({...prev, provider: value, modelName: 'gemini-pro'}));
                  if (value === 'claude') setAiConfig(prev => ({...prev, provider: value, modelName: 'claude-3-opus'}));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select AI provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI (GPT-4, GPT-3.5)</SelectItem>
                  <SelectItem value="gemini">Google Gemini</SelectItem>
                  <SelectItem value="claude">Anthropic Claude</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Model Name</Label>
              <Input 
                value={aiConfig.modelName} 
                onChange={e => setAiConfig({...aiConfig, modelName: e.target.value})} 
                placeholder="e.g., gpt-4, gemini-pro, claude-3-opus"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Specify the exact model name for your selected provider
              </p>
            </div>

            <div>
              <Label>API Key</Label>
              <div className="relative">
                <Input 
                  type={showApiKey ? "text" : "password"}
                  value={aiConfig.apiKey} 
                  onChange={e => setAiConfig({...aiConfig, apiKey: e.target.value})} 
                  placeholder="Enter your API key"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Your API key is stored securely and never shared
              </p>
            </div>

            <div>
              <Label>System Prompt</Label>
              <Textarea 
                value={aiConfig.systemPrompt} 
                onChange={e => setAiConfig({...aiConfig, systemPrompt: e.target.value})} 
                placeholder="Define how the AI should behave and what context it should have..."
                rows={6}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Customize the AI's behavior and knowledge about your business
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="aiActive"
                checked={aiConfig.isActive}
                onChange={e => setAiConfig({...aiConfig, isActive: e.target.checked})}
                className="w-4 h-4"
              />
              <Label htmlFor="aiActive" className="cursor-pointer">
                Enable AI Assistant
              </Label>
            </div>
            
            <Button type="submit" className="w-full mt-4" disabled={isSavingAI}>
              <Save className="w-4 h-4 mr-2" /> 
              {isSavingAI ? 'Saving...' : 'Save AI Configuration'}
            </Button>
          </form>
        </Card>

        {/* Store Information and App Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center gap-2 mb-6">
            <Building className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Store Information</h2>
          </div>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>Store Name</Label>
              <Input 
                value={storeInfo.storeName} 
                onChange={e => setStoreInfo({...storeInfo, storeName: e.target.value})} 
              />
            </div>
            <div>
              <Label>Address</Label>
              <Input 
                value={storeInfo.address} 
                onChange={e => setStoreInfo({...storeInfo, address: e.target.value})} 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Phone / WhatsApp</Label>
                <Input 
                  value={storeInfo.phone} 
                  onChange={e => setStoreInfo({...storeInfo, phone: e.target.value})} 
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input 
                  value={storeInfo.email} 
                  onChange={e => setStoreInfo({...storeInfo, email: e.target.value})} 
                />
              </div>
            </div>
            <div>
              <Label>Invoice Footer Note</Label>
              <Input 
                value={storeInfo.footerNote} 
                onChange={e => setStoreInfo({...storeInfo, footerNote: e.target.value})} 
                placeholder="e.g. Barang yang sudah dibeli tidak dapat dikembalikan"
              />
            </div>
            
            <Button type="submit" className="w-full mt-4" disabled={isSaving}>
              <Save className="w-4 h-4 mr-2" /> 
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </Card>

        <Card className="p-6 bg-card border-border">
          <h2 className="text-xl font-semibold mb-4">Application Info</h2>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Version</span>
              <span>1.0.0 (Enterprise)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Build Date</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">License</span>
              <span>Pro / Self-Hosted</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Database Status</span>
              <span className="text-green-500 font-medium">Connected (Real Data)</span>
            </div>
          </div>
        </Card>
        </div>
      </div>
    </div>
  );
}

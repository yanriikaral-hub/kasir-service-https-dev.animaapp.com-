import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Edit2, Trash2, Shield, Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Feature = {
  id: string;
  name: string;
  path: string;
  icon: string;
  category: string;
  description: string;
};

const AVAILABLE_FEATURES: Feature[] = [
  { id: 'feat-1', name: 'Dashboard', path: '/', icon: '📊', category: 'Core', description: 'View dashboard and metrics' },
  { id: 'feat-2', name: 'Orders', path: '/orders', icon: '📋', category: 'Core', description: 'Manage service orders' },
  { id: 'feat-3', name: 'New Order', path: '/orders/new', icon: '➕', category: 'Core', description: 'Create new orders' },
  { id: 'feat-4', name: 'Customers', path: '/customers', icon: '👥', category: 'Management', description: 'Manage customers' },
  { id: 'feat-5', name: 'Staff', path: '/staff', icon: '👨‍💼', category: 'Management', description: 'Manage staff members' },
  { id: 'feat-6', name: 'Reports', path: '/reports', icon: '📈', category: 'Reports', description: 'View reports and analytics' },
  { id: 'feat-7', name: 'RBAC Settings', path: '/rbac', icon: '🔐', category: 'Settings', description: 'Manage roles and permissions' },
];

export default function DivisionManagement() {
  const { toast } = useToast();
  
  // Fetch Real Data
  const { data: divisions, isPending, error } = useQuery('Division');
  const { create, update, remove } = useMutation('Division');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDivision, setEditingDivision] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    features: [] as string[],
  });

  const handleOpenDialog = (division?: any) => {
    if (division) {
      setEditingDivision(division);
      let parsedFeatures: string[] = [];
      try {
        parsedFeatures = JSON.parse(division.features || '[]');
      } catch (e) {
        parsedFeatures = [];
      }

      setFormData({
        name: division.name,
        description: division.description,
        features: parsedFeatures,
      });
    } else {
      setEditingDivision(null);
      setFormData({
        name: '',
        description: '',
        features: [],
      });
    }
    setIsDialogOpen(true);
  };

  const handleToggleFeature = (featureId: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter(id => id !== featureId)
        : [...prev.features, featureId],
    }));
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Division name is required',
        variant: 'destructive',
      });
      return;
    }

    if (formData.features.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please select at least one feature',
        variant: 'destructive',
      });
      return;
    }

    try {
      const featuresJson = JSON.stringify(formData.features);

      if (editingDivision) {
        await update(editingDivision.id, {
          name: formData.name,
          description: formData.description,
          features: featuresJson
        });
        toast({
          title: 'Success',
          description: 'Division updated successfully',
        });
      } else {
        await create({
          name: formData.name,
          description: formData.description,
          features: featuresJson,
          isActive: true,
        });
        toast({
          title: 'Success',
          description: 'Division created successfully',
        });
      }
      setIsDialogOpen(false);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to save division',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (divisionId: string, divisionName: string) => {
    if (divisionName === 'Owner') {
      toast({
        title: 'Action Denied',
        description: 'Cannot delete the Owner division.',
        variant: 'destructive',
      });
      return;
    }

    if (!confirm('Are you sure you want to delete this division?')) return;

    try {
      await remove(divisionId);
      toast({
        title: 'Success',
        description: 'Division deleted successfully',
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: 'Failed to delete division',
        variant: 'destructive',
      });
    }
  };

  const groupedFeatures = AVAILABLE_FEATURES.reduce((acc, feature) => {
    if (!acc[feature.category]) {
      acc[feature.category] = [];
    }
    acc[feature.category].push(feature);
    return acc;
  }, {} as Record<string, Feature[]>);

  if (isPending) return <div className="p-8 text-center">Loading divisions...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading divisions</div>;

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
            <Shield className="w-8 h-8" />
            Division Management
          </h1>
          <p className="text-muted-foreground text-body font-normal">
            Create and manage divisions with custom feature access
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Division
        </Button>
      </div>

      {/* Divisions List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {divisions?.map(division => {
          let features: string[] = [];
          try {
            features = JSON.parse(division.features || '[]');
          } catch (e) { features = [] }

          return (
            <Card key={division.id} className="p-6 bg-card border-border">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-card-foreground text-h3 font-semibold mb-1">
                    {division.name}
                  </h3>
                  <p className="text-muted-foreground text-body-sm font-normal mb-3">
                    {division.description}
                  </p>
                  <Badge className="bg-primary/20 text-primary border-primary/30">
                    {features.length} Features
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleOpenDialog(division)}
                    className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  {division.name !== 'Owner' && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(division.id, division.name)}
                      className="bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              <Separator className="bg-border mb-4" />

              <div className="space-y-2">
                <p className="text-muted-foreground text-body-sm font-normal mb-2">
                  Assigned Features:
                </p>
                <div className="flex flex-wrap gap-2">
                  {features.map(featureId => {
                    const feature = AVAILABLE_FEATURES.find(f => f.id === featureId);
                    return feature ? (
                      <Badge
                        key={featureId}
                        className="bg-muted text-foreground border-border"
                      >
                        {feature.icon} {feature.name}
                      </Badge>
                    ) : null;
                  })}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card text-card-foreground border-border max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-card-foreground text-h2 font-semibold">
              {editingDivision ? 'Edit Division' : 'Create New Division'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-body font-normal">
              Configure division details and assign features
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <Label className="text-foreground text-body-sm font-normal mb-2 block">
                  Division Name *
                </Label>
                <Input
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Senior Technician, Manager"
                  className="bg-background text-foreground border-input"
                />
              </div>

              <div>
                <Label className="text-foreground text-body-sm font-normal mb-2 block">
                  Description
                </Label>
                <Input
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of this division"
                  className="bg-background text-foreground border-input"
                />
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Features Selection */}
            <div>
              <Label className="text-foreground text-body font-semibold mb-4 block">
                Assign Features ({formData.features.length} selected)
              </Label>

              {Object.entries(groupedFeatures).map(([category, features]) => (
                <div key={category} className="mb-6">
                  <h4 className="text-foreground text-body-sm font-semibold mb-3 flex items-center gap-2">
                    <Badge className="bg-primary/20 text-primary border-primary/30">
                      {category}
                    </Badge>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {features.map(feature => {
                      const isSelected = formData.features.includes(feature.id);
                      return (
                        <button
                          key={feature.id}
                          onClick={() => handleToggleFeature(feature.id)}
                          className={`p-4 rounded-md border-2 transition-all text-left ${
                            isSelected
                              ? 'border-primary bg-primary/10'
                              : 'border-border bg-muted/50 hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{feature.icon}</span>
                              <span className="text-foreground text-body font-semibold">
                                {feature.name}
                              </span>
                            </div>
                            {isSelected ? (
                              <Check className="w-5 h-5 text-primary" />
                            ) : (
                              <X className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>
                          <p className="text-muted-foreground text-caption font-normal">
                            {feature.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleSave}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
              >
                {editingDivision ? 'Update Division' : 'Create Division'}
              </Button>
              <Button
                onClick={() => setIsDialogOpen(false)}
                variant="outline"
                className="flex-1 bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Edit2, Trash2, Building2, MapPin, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Branch = {
  id: string;
  name: string;
  address: string;
  phone: string;
  employeeCount: number;
  isActive: boolean;
  createdAt: Date;
};

export default function BranchManagement() {
  const { toast } = useToast();
  const [branches, setBranches] = useState<Branch[]>([
    {
      id: 'branch-1',
      name: 'Main Branch - Jakarta',
      address: 'Jl. Sudirman No. 123, Jakarta Pusat',
      phone: '021-12345678',
      employeeCount: 15,
      isActive: true,
      createdAt: new Date('2024-01-01'),
    },
    {
      id: 'branch-2',
      name: 'Branch 2 - Bandung',
      address: 'Jl. Asia Afrika No. 45, Bandung',
      phone: '022-87654321',
      employeeCount: 8,
      isActive: true,
      createdAt: new Date('2024-02-15'),
    },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
  });

  const handleOpenDialog = (branch?: Branch) => {
    if (branch) {
      setEditingBranch(branch);
      setFormData({
        name: branch.name,
        address: branch.address,
        phone: branch.phone,
      });
    } else {
      setEditingBranch(null);
      setFormData({
        name: '',
        address: '',
        phone: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Branch name is required',
        variant: 'destructive',
      });
      return;
    }

    if (editingBranch) {
      setBranches(prev =>
        prev.map(branch =>
          branch.id === editingBranch.id
            ? { ...branch, ...formData }
            : branch
        )
      );
      toast({
        title: 'Success',
        description: 'Branch updated successfully',
      });
    } else {
      const newBranch: Branch = {
        id: `branch-${Date.now()}`,
        ...formData,
        employeeCount: 0,
        isActive: true,
        createdAt: new Date(),
      };
      setBranches(prev => [...prev, newBranch]);
      toast({
        title: 'Success',
        description: 'Branch created successfully',
      });
    }

    setIsDialogOpen(false);
  };

  const handleDelete = (branchId: string) => {
    const branch = branches.find(b => b.id === branchId);
    if (branch && branch.employeeCount > 0) {
      toast({
        title: 'Cannot Delete',
        description: 'Cannot delete branch with assigned employees',
        variant: 'destructive',
      });
      return;
    }

    if (!confirm('Are you sure you want to delete this branch?')) return;

    setBranches(prev => prev.filter(b => b.id !== branchId));
    toast({
      title: 'Success',
      description: 'Branch deleted successfully',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
            <Building2 className="w-8 h-8" />
            Branch Management
          </h1>
          <p className="text-muted-foreground text-body font-normal">
            Manage business branches and locations
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Branch
        </Button>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {branches.map(branch => (
          <Card key={branch.id} className="p-6 bg-card border-border hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-card-foreground text-h4 font-semibold mb-2">
                  {branch.name}
                </h3>
                <Badge
                  className={
                    branch.isActive
                      ? 'bg-success/20 text-success border-success/30'
                      : 'bg-gray-600/20 text-gray-300 border-gray-600/30'
                  }
                >
                  {branch.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleOpenDialog(branch)}
                  className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleDelete(branch.id)}
                  className="bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground mt-1 flex-shrink-0" />
                <p className="text-muted-foreground text-body-sm font-normal">
                  {branch.address}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <p className="text-muted-foreground text-body-sm font-normal">
                  {branch.phone}
                </p>
              </div>

              <div className="pt-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-body-sm font-normal">
                    Employees
                  </span>
                  <Badge className="bg-primary/20 text-primary border-primary/30">
                    {branch.employeeCount}
                  </Badge>
                </div>
              </div>

              <p className="text-muted-foreground text-caption font-normal">
                Created: {branch.createdAt.toLocaleDateString()}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card text-card-foreground border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-card-foreground text-h2 font-semibold">
              {editingBranch ? 'Edit Branch' : 'Add New Branch'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-body font-normal">
              Enter branch details and location information
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                Branch Name *
              </Label>
              <Input
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Main Branch - Jakarta"
                className="bg-background text-foreground border-input"
              />
            </div>

            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                Address
              </Label>
              <Input
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                placeholder="Jl. Sudirman No. 123, Jakarta"
                className="bg-background text-foreground border-input"
              />
            </div>

            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                Phone Number
              </Label>
              <Input
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                placeholder="021-12345678"
                className="bg-background text-foreground border-input"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleSave}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
              >
                {editingBranch ? 'Update Branch' : 'Create Branch'}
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

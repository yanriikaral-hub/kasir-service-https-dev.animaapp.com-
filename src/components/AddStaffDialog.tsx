import { useState } from 'react';
import { useMutation } from '@animaapp/playground-react-sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface AddStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddStaffDialog({ open, onOpenChange }: AddStaffDialogProps) {
  const { toast } = useToast();
  const { create, isPending } = useMutation('Staff');
  
  const [formData, setFormData] = useState({
    name: '',
    role: 'Technician',
    status: 'active',
    commissionTarget: 3000
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.role) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await create({
        name: formData.name,
        role: formData.role,
        status: formData.status,
        completedJobs: 0,
        activeJobs: 0,
        commission: 0,
        commissionTarget: formData.commissionTarget
      });

      toast({
        title: 'Staff Added',
        description: 'New staff member has been added successfully.',
      });

      setFormData({
        name: '',
        role: 'Technician',
        status: 'active',
        commissionTarget: 3000
      });
      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add staff member. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-card-foreground text-h2 font-semibold">Add New Staff Member</DialogTitle>
          <DialogDescription className="text-muted-foreground text-body font-normal">
            Enter staff member information to add them to your team.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="staff-name" className="text-foreground text-body-sm font-normal mb-2 block">
              Name *
            </Label>
            <Input
              id="staff-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div>
            <Label htmlFor="staff-role" className="text-foreground text-body-sm font-normal mb-2 block">
              Role *
            </Label>
            <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
              <SelectTrigger id="staff-role" className="bg-background text-foreground border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="Senior Technician" className="text-foreground cursor-pointer">Senior Technician</SelectItem>
                <SelectItem value="Technician" className="text-foreground cursor-pointer">Technician</SelectItem>
                <SelectItem value="Junior Technician" className="text-foreground cursor-pointer">Junior Technician</SelectItem>
                <SelectItem value="Specialist" className="text-foreground cursor-pointer">Specialist</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="staff-status" className="text-foreground text-body-sm font-normal mb-2 block">
              Status *
            </Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger id="staff-status" className="bg-background text-foreground border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="active" className="text-foreground cursor-pointer">Active</SelectItem>
                <SelectItem value="inactive" className="text-foreground cursor-pointer">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="commission-target" className="text-foreground text-body-sm font-normal mb-2 block">
              Commission Target ($)
            </Label>
            <Input
              id="commission-target"
              type="number"
              min="0"
              value={formData.commissionTarget}
              onChange={(e) => setFormData({ ...formData, commissionTarget: parseInt(e.target.value) || 0 })}
              className="bg-background text-foreground border-input"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
            >
              {isPending ? 'Adding...' : 'Add Staff Member'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

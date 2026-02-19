import { useState, useEffect } from 'react';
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

interface EditStaffDialogProps {
  staff: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditStaffDialog({ staff, open, onOpenChange }: EditStaffDialogProps) {
  const { toast } = useToast();
  const { update, isPending } = useMutation('Staff');
  
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    status: '',
    completedJobs: 0,
    activeJobs: 0,
    commission: 0,
    commissionTarget: 0
  });

  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.name,
        role: staff.role,
        status: staff.status,
        completedJobs: staff.completedJobs,
        activeJobs: staff.activeJobs,
        commission: staff.commission,
        commissionTarget: staff.commissionTarget
      });
    }
  }, [staff]);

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
      await update(staff.id, formData);

      toast({
        title: 'Staff Updated',
        description: 'Staff member has been updated successfully.',
      });

      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to update staff member. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-card-foreground text-h2 font-semibold">Edit Staff Member</DialogTitle>
          <DialogDescription className="text-muted-foreground text-body font-normal">
            Update staff member information.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="edit-staff-name" className="text-foreground text-body-sm font-normal mb-2 block">
              Name *
            </Label>
            <Input
              id="edit-staff-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div>
            <Label htmlFor="edit-staff-role" className="text-foreground text-body-sm font-normal mb-2 block">
              Role *
            </Label>
            <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
              <SelectTrigger id="edit-staff-role" className="bg-background text-foreground border-input">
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
            <Label htmlFor="edit-staff-status" className="text-foreground text-body-sm font-normal mb-2 block">
              Status *
            </Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger id="edit-staff-status" className="bg-background text-foreground border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="active" className="text-foreground cursor-pointer">Active</SelectItem>
                <SelectItem value="inactive" className="text-foreground cursor-pointer">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-completed-jobs" className="text-foreground text-body-sm font-normal mb-2 block">
                Completed Jobs
              </Label>
              <Input
                id="edit-completed-jobs"
                type="number"
                min="0"
                value={formData.completedJobs}
                onChange={(e) => setFormData({ ...formData, completedJobs: parseInt(e.target.value) || 0 })}
                className="bg-background text-foreground border-input"
              />
            </div>

            <div>
              <Label htmlFor="edit-active-jobs" className="text-foreground text-body-sm font-normal mb-2 block">
                Active Jobs
              </Label>
              <Input
                id="edit-active-jobs"
                type="number"
                min="0"
                value={formData.activeJobs}
                onChange={(e) => setFormData({ ...formData, activeJobs: parseInt(e.target.value) || 0 })}
                className="bg-background text-foreground border-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-commission" className="text-foreground text-body-sm font-normal mb-2 block">
                Commission ($)
              </Label>
              <Input
                id="edit-commission"
                type="number"
                min="0"
                value={formData.commission}
                onChange={(e) => setFormData({ ...formData, commission: parseInt(e.target.value) || 0 })}
                className="bg-background text-foreground border-input"
              />
            </div>

            <div>
              <Label htmlFor="edit-commission-target" className="text-foreground text-body-sm font-normal mb-2 block">
                Target ($)
              </Label>
              <Input
                id="edit-commission-target"
                type="number"
                min="0"
                value={formData.commissionTarget}
                onChange={(e) => setFormData({ ...formData, commissionTarget: parseInt(e.target.value) || 0 })}
                className="bg-background text-foreground border-input"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
            >
              {isPending ? 'Updating...' : 'Update Staff Member'}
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

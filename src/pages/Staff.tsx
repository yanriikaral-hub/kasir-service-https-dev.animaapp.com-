import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Plus, DollarSign, CheckCircle, Clock, Edit2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AddStaffDialog from '../components/AddStaffDialog';
import EditStaffDialog from '../components/EditStaffDialog';

export default function Staff() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);

  const { data: staff, isPending, error } = useQuery('Staff', {
    orderBy: { completedJobs: 'desc' }
  });

  const { remove, isPending: isDeleting } = useMutation('Staff');

  const handleDeleteStaff = async (staffId: string, staffName: string) => {
    if (!confirm(`Are you sure you want to delete ${staffName}?`)) return;

    try {
      await remove(staffId);
      toast({
        title: 'Staff Deleted',
        description: 'Staff member has been deleted successfully.',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to delete staff member.',
        variant: 'destructive',
      });
    }
  };

  if (isPending) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground text-h3">Loading staff...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-error text-h3">Error loading staff: {error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2">Staff</h1>
          <p className="text-muted-foreground text-body font-normal">Manage technicians and track performance</p>
        </div>
        <Button 
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Staff Member
        </Button>
      </div>

      {/* Staff Grid */}
      {!staff || staff.length === 0 ? (
        <Card className="p-12 bg-card border-border text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-card-foreground text-h3 font-semibold mb-2">No staff members yet</h3>
            <p className="text-muted-foreground text-body font-normal mb-6">
              Get started by adding your first staff member
            </p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Staff Member
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {staff.map((member) => {
            const commissionPercentage = (member.commission / member.commissionTarget) * 100;

            return (
              <Card key={member.id} className="p-6 bg-card border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-250">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-card-foreground text-h3 font-semibold mb-1">{member.name}</h3>
                    <p className="text-muted-foreground text-body-sm font-normal mb-2">{member.role}</p>
                    <Badge className={member.status === 'active' ? 'bg-success/20 text-success border-success/30' : 'bg-gray-600/20 text-gray-300 border-gray-600/30'}>
                      {member.status}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setEditingStaff(member)}
                      className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => handleDeleteStaff(member.id, member.name)}
                      disabled={isDeleting}
                      className="bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-3 bg-muted/50 rounded-md">
                    <CheckCircle className="w-5 h-5 text-success mx-auto mb-1" />
                    <p className="text-card-foreground text-h4 font-semibold">{member.completedJobs}</p>
                    <p className="text-muted-foreground text-caption font-normal">Completed</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-md">
                    <Clock className="w-5 h-5 text-warning mx-auto mb-1" />
                    <p className="text-card-foreground text-h4 font-semibold">{member.activeJobs}</p>
                    <p className="text-muted-foreground text-caption font-normal">Active</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-md">
                    <DollarSign className="w-5 h-5 text-accent mx-auto mb-1" />
                    <p className="text-card-foreground text-h4 font-semibold">${member.commission}</p>
                    <p className="text-muted-foreground text-caption font-normal">Commission</p>
                  </div>
                </div>

                {/* Commission Progress */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground text-body-sm font-normal">Commission Progress</span>
                    <span className="text-card-foreground text-body-sm font-semibold">
                      {commissionPercentage.toFixed(0)}%
                    </span>
                  </div>
                  <Progress value={commissionPercentage} className="h-2 mb-2" />
                  <p className="text-muted-foreground text-caption font-normal">
                    ${member.commission} of ${member.commissionTarget} target
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddStaffDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      {editingStaff && (
        <EditStaffDialog
          staff={editingStaff}
          open={!!editingStaff}
          onOpenChange={(open) => !open && setEditingStaff(null)}
        />
      )}
    </div>
  );
}

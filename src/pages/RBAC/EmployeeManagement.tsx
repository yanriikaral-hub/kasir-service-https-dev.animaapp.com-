import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Edit2, Trash2, Users, Eye, EyeOff, Camera, Upload, X, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import WhatsAppButton from '@/components/WhatsAppButton';

export default function EmployeeManagement() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    whatsappNumber: '',
    username: '',
    password: '',
    confirmPassword: '',
    divisionId: '',
    branchId: '',
    idCardPhoto: '',
  });

  // Fetch Real Data
  const { data: employees, isPending: isLoadingEmployees } = useQuery('Employee');
  const { data: divisions } = useQuery('Division');
  const { data: branches } = useQuery('Branch');

  // Mutations
  const { create, update, remove } = useMutation('Employee');

  const handleOpenDialog = (employee?: any) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData({
        fullName: employee.fullName,
        address: employee.address || '',
        whatsappNumber: employee.whatsappNumber,
        username: employee.username,
        password: '', // Don't show existing password
        confirmPassword: '',
        divisionId: employee.divisionId,
        branchId: employee.branchId,
        idCardPhoto: employee.idCardPhoto || '',
      });
    } else {
      setEditingEmployee(null);
      setFormData({
        fullName: '',
        address: '',
        whatsappNumber: '',
        username: '',
        password: '',
        confirmPassword: '',
        divisionId: '',
        branchId: '',
        idCardPhoto: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, idCardPhoto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!formData.fullName.trim() || !formData.username.trim()) {
      toast({ title: 'Validation Error', description: 'Full name and username are required', variant: 'destructive' });
      return;
    }

    // Password Validation
    if (!editingEmployee && !formData.password) {
      toast({ title: 'Validation Error', description: 'Password is required for new employees', variant: 'destructive' });
      return;
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      toast({ title: 'Validation Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }

    try {
      const employeeData: any = {
        fullName: formData.fullName,
        address: formData.address,
        whatsappNumber: formData.whatsappNumber,
        username: formData.username,
        divisionId: formData.divisionId,
        branchId: formData.branchId,
        idCardPhoto: formData.idCardPhoto,
        isActive: true,
      };

      // Only update password if provided
      if (formData.password) {
        employeeData.password = formData.password;
      }

      if (editingEmployee) {
        await update(editingEmployee.id, employeeData);
        toast({ title: 'Success', description: 'Employee updated successfully' });
      } else {
        await create(employeeData);
        toast({ title: 'Success', description: 'Employee created successfully' });
      }
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleDelete = async (employee: any) => {
    // PROTEKSI AKUN OWNER
    if (employee.username === 'yanri') {
      toast({
        title: 'Akses Ditolak',
        description: 'Akun Owner Utama tidak dapat dihapus!',
        variant: 'destructive',
      });
      return;
    }

    if (!confirm(`Are you sure you want to delete ${employee.fullName}?`)) return;

    try {
      await remove(employee.id);
      toast({ title: 'Success', description: 'Employee deleted successfully' });
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to delete employee', variant: 'destructive' });
    }
  };

  const handleToggleStatus = async (employee: any) => {
    // PROTEKSI AKUN OWNER
    if (employee.username === 'yanri') {
      toast({
        title: 'Akses Ditolak',
        description: 'Akun Owner Utama tidak dapat dinonaktifkan!',
        variant: 'destructive',
      });
      return;
    }

    try {
      await update(employee.id, { isActive: !employee.isActive });
      toast({ title: 'Success', description: `Employee ${!employee.isActive ? 'activated' : 'deactivated'}` });
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    }
  };

  if (isLoadingEmployees) {
    return <div className="p-8 text-center">Loading employees...</div>;
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
            <Users className="w-8 h-8" />
            Employee Management
          </h1>
          <p className="text-muted-foreground text-body font-normal">
            Manage employee accounts with role and branch assignments
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Employee
        </Button>
      </div>

      {/* Employees List */}
      <div className="space-y-4">
        {employees?.map(employee => {
          const division = divisions?.find(d => d.id === employee.divisionId);
          const branch = branches?.find(b => b.id === employee.branchId);
          const isOwner = employee.username === 'yanri';

          return (
            <Card key={employee.id} className={`p-6 bg-card border-border ${isOwner ? 'border-primary/50 bg-primary/5' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Personal Info */}
                  <div>
                    <h3 className="text-card-foreground text-h4 font-semibold mb-3 flex items-center gap-2">
                      {employee.fullName}
                      {isOwner && <ShieldAlert className="w-4 h-4 text-primary" />}
                    </h3>
                    <div className="space-y-2">
                      <p className="text-muted-foreground text-body-sm font-normal">
                        <span className="font-semibold">Username:</span> {employee.username}
                      </p>
                      <p className="text-muted-foreground text-body-sm font-normal">
                        <span className="font-semibold">Address:</span> {employee.address || '-'}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-body-sm font-normal">
                          <span className="font-semibold">WhatsApp:</span> {employee.whatsappNumber}
                        </span>
                        <WhatsAppButton phone={employee.whatsappNumber} size="icon" />
                      </div>
                    </div>
                  </div>

                  {/* Division & Branch */}
                  <div>
                    <h4 className="text-muted-foreground text-body-sm font-semibold mb-3">
                      Assignment
                    </h4>
                    <div className="space-y-2">
                      <div>
                        <p className="text-muted-foreground text-caption font-normal mb-1">
                          Division
                        </p>
                        <Badge className="bg-primary/20 text-primary border-primary/30">
                          {division?.name || 'Unassigned'}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-caption font-normal mb-1">
                          Branch
                        </p>
                        <Badge className="bg-info/20 text-info border-info/30">
                          {branch?.name || 'Unassigned'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Status & Actions */}
                  <div>
                    <h4 className="text-muted-foreground text-body-sm font-semibold mb-3">
                      Status
                    </h4>
                    <div className="space-y-3">
                      <Badge
                        className={
                          employee.isActive
                            ? 'bg-success/20 text-success border-success/30'
                            : 'bg-gray-600/20 text-gray-300 border-gray-600/30'
                        }
                      >
                        {employee.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <p className="text-muted-foreground text-caption font-normal">
                        Created: {new Date(employee.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleOpenDialog(employee)}
                    className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  
                  {!isOwner && (
                    <>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleToggleStatus(employee)}
                        className={
                          employee.isActive
                            ? 'bg-warning/10 text-warning border-warning/30 hover:bg-warning/20'
                            : 'bg-success/10 text-success border-success/30 hover:bg-success/20'
                        }
                      >
                        {employee.isActive ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(employee)}
                        className="bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card text-card-foreground border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-card-foreground text-h2 font-semibold">
              {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-body font-normal">
              Fill in employee details and assign division and branch
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Full Name */}
            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                Full Name *
              </Label>
              <Input
                value={formData.fullName}
                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="John Doe"
                className="bg-background text-foreground border-input"
              />
            </div>

            {/* Address */}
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

            {/* WhatsApp Number */}
            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                WhatsApp Number
              </Label>
              <Input
                value={formData.whatsappNumber}
                onChange={e => setFormData({ ...formData, whatsappNumber: e.target.value })}
                placeholder="628123456789"
                className="bg-background text-foreground border-input"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Format: 628xxx (without +)
              </p>
            </div>

            {/* ID Card Photo */}
            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                ID Card Photo (KTP)
              </Label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('ktp-camera')?.click()}
                    className="bg-primary text-primary-foreground border-primary hover:bg-primary-hover font-normal"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Take Photo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('ktp-upload')?.click()}
                    className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Gallery
                  </Button>
                  <input
                    id="ktp-camera"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <input
                    id="ktp-upload"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>

                {formData.idCardPhoto && (
                  <div className="relative group w-full max-w-xs">
                    <img
                      src={formData.idCardPhoto}
                      alt="ID Card Preview"
                      className="w-full h-40 object-cover rounded-md border-2 border-border"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, idCardPhoto: '' }))}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full w-6 h-6 flex items-center justify-center shadow-lg hover:bg-destructive/90"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Username */}
            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                Username *
              </Label>
              <Input
                value={formData.username}
                onChange={e => setFormData({ ...formData, username: e.target.value })}
                placeholder="john.doe"
                className="bg-background text-foreground border-input"
                disabled={editingEmployee?.username === 'yanri'} // Prevent changing owner username
              />
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground text-body-sm font-normal mb-2 block">
                  Password {editingEmployee ? '(Leave blank to keep)' : '*'}
                </Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="bg-background text-foreground border-input"
                />
              </div>
              <div>
                <Label className="text-foreground text-body-sm font-normal mb-2 block">
                  Confirm Password
                </Label>
                <Input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  className="bg-background text-foreground border-input"
                />
              </div>
            </div>

            {/* Division */}
            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                Division *
              </Label>
              <Select value={formData.divisionId} onValueChange={value => setFormData({ ...formData, divisionId: value })}>
                <SelectTrigger className="bg-background text-foreground border-input">
                  <SelectValue placeholder="Select division" />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground border-border">
                  {divisions?.map(division => (
                    <SelectItem key={division.id} value={division.id} className="text-foreground cursor-pointer">
                      {division.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Branch */}
            <div>
              <Label className="text-foreground text-body-sm font-normal mb-2 block">
                Branch Placement *
              </Label>
              <Select value={formData.branchId} onValueChange={value => setFormData({ ...formData, branchId: value })}>
                <SelectTrigger className="bg-background text-foreground border-input">
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground border-border">
                  {branches?.map(branch => (
                    <SelectItem key={branch.id} value={branch.id} className="text-foreground cursor-pointer">
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleSave}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
              >
                {editingEmployee ? 'Update Employee' : 'Create Employee'}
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

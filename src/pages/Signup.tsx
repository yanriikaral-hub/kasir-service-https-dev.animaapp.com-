import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Signup() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'technician'
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate signup - in production, this would call your auth API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: t('common.success'),
        description: 'Account created successfully! Please login.',
      });
      
      navigate('/login');
    } catch (error) {
      toast({
        title: t('common.error'),
        description: 'Failed to create account. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md p-8 bg-card border-border">
        <div className="text-center mb-8">
          <div className="w-24 h-24 mx-auto mb-4 flex items-center justify-center">
            <img 
              src="https://c.animaapp.com/ml7w8unjJzOwH1/img/uploaded-asset-1770963984418-0.png" 
              alt="NEVRA Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2">{t('auth.createAccount')}</h1>
          <p className="text-muted-foreground text-body font-normal">{t('auth.signupSubtitle')}</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <Label htmlFor="name" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('auth.name')}
            </Label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div>
            <Label htmlFor="email" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('auth.email')}
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@email.com"
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div>
            <Label htmlFor="password" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('auth.password')}
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div>
            <Label htmlFor="role" className="text-foreground text-body-sm font-normal mb-2 block">
              {t('auth.role')}
            </Label>
            <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
              <SelectTrigger id="role" className="bg-background text-foreground border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="admin" className="text-foreground cursor-pointer">{t('auth.admin')}</SelectItem>
                <SelectItem value="technician" className="text-foreground cursor-pointer">{t('auth.technician')}</SelectItem>
                <SelectItem value="cashier" className="text-foreground cursor-pointer">{t('auth.cashier')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
          >
            {isLoading ? t('auth.creatingAccount') : t('auth.createAccount')}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-muted-foreground text-body-sm font-normal">
            {t('auth.haveAccount')}{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-primary hover:underline font-normal"
            >
              {t('auth.signIn')}
            </button>
          </p>
        </div>
      </Card>
    </div>
  );
}

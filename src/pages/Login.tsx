import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { User, Lock } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { login } = useAuth();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(username, password);
      
      toast({
        title: t('common.success'),
        description: 'Login berhasil!',
      });
      
      // Navigation is handled in AuthContext
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: error.message || 'Username atau password salah.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md p-8 bg-card border-border shadow-xl">
        <div className="text-center mb-8">
          <div className="w-32 h-32 mx-auto mb-4 flex items-center justify-center">
            <img 
              src="https://c.animaapp.com/ml7w8unjJzOwH1/img/uploaded-asset-1770963984418-0.png" 
              alt="NEVRA Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-card-foreground text-h2 font-bold mb-1">NEVRA POS SERVICE</h1>
          <p className="text-xs text-muted-foreground mb-2">powered by ikaral</p>
          <p className="text-muted-foreground text-body font-normal">Sistem Manajemen Service Profesional</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-foreground font-medium">
              Username
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="pl-10 bg-background text-foreground border-input h-11"
                required
                autoFocus
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-foreground font-medium">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="pl-10 bg-background text-foreground border-input h-11"
                required
              />
            </div>
          </div>
          
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground hover:bg-primary-hover font-bold h-11 text-base mt-4"
          >
            {isLoading ? 'Sedang Masuk...' : 'Masuk ke Aplikasi'}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Butuh bantuan? Hubungi Administrator</p>
        </div>
      </Card>
    </div>
  );
}

import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WhatsAppButtonProps {
  phone: string;
  className?: string;
  size?: 'sm' | 'default' | 'lg' | 'icon';
}

export default function WhatsAppButton({ phone, className, size = 'sm' }: WhatsAppButtonProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Clean phone number (remove spaces, dashes, etc.)
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    
    // Format for WhatsApp (ensure it starts with country code)
    let waPhone = cleanPhone;
    if (!waPhone.startsWith('62') && waPhone.startsWith('0')) {
      waPhone = '62' + waPhone.substring(1);
    }
    
    // Open WhatsApp
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const url = isMobile 
      ? `whatsapp://send?phone=${waPhone}`
      : `https://web.whatsapp.com/send?phone=${waPhone}`;
    
    window.open(url, '_blank');
  };

  return (
    <Button
      onClick={handleClick}
      size={size}
      variant="outline"
      className={`bg-success/10 text-success border-success/30 hover:bg-success/20 ${className}`}
    >
      <MessageCircle className="w-4 h-4" />
    </Button>
  );
}

import { Badge } from '@/components/ui/badge';
import { NotificationStatus } from '@/types';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

interface NotificationBadgeProps {
  status: NotificationStatus | null;
  sent?: boolean;
  className?: string;
}

export function NotificationBadge({ status, sent, className }: NotificationBadgeProps) {
  if (!status && !sent) {
    return (
      <Badge variant="secondary" className={`text-xs ${className}`}>
        <Clock className="h-3 w-3 mr-1" />
        None
      </Badge>
    );
  }
  
  if (sent === true || status === 'SENT') {
    return (
      <Badge className={`text-xs bg-green-100 text-green-800 hover:bg-green-100 ${className}`}>
        <CheckCircle className="h-3 w-3 mr-1" />
        Sent
      </Badge>
    );
  }
  
  if (status === 'FAILED') {
    return (
      <Badge className={`text-xs bg-red-100 text-red-800 hover:bg-red-100 ${className}`}>
        <XCircle className="h-3 w-3 mr-1" />
        Failed
      </Badge>
    );
  }
  
  if (status === 'PENDING') {
    return (
      <Badge className={`text-xs bg-orange-100 text-orange-800 hover:bg-orange-100 ${className}`}>
        <AlertCircle className="h-3 w-3 mr-1" />
        Pending
      </Badge>
    );
  }
  
  return (
    <Badge variant="secondary" className={`text-xs ${className}`}>
      <Clock className="h-3 w-3 mr-1" />
      Unknown
    </Badge>
  );
}
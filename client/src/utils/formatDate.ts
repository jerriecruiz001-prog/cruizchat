import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';

export const formatMessageTime = (date: string | Date): string => {
  const d = new Date(date);
  return format(d, 'HH:mm');
};

export const formatConversationTime = (date: string | Date): string => {
  const d = new Date(date);
  if (isToday(d)) return format(d, 'HH:mm');
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'dd/MM/yy');
};

export const formatLastSeen = (date: string | Date): string => {
  const d = new Date(date);
  return formatDistanceToNow(d, { addSuffix: true });
};

export const formatFullDate = (date: string | Date): string => {
  return format(new Date(date), 'MMMM d, yyyy');
};

export const isSameDay = (a: string | Date, b: string | Date): boolean => {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
};

import { formatDistanceToNow, format } from 'date-fns';
import { vi } from 'date-fns/locale';

export function formatRelativeDate(dateStr: string): string {
    try {
        return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: vi });
    } catch {
        return dateStr;
    }
}

export function formatDate(dateStr: string): string {
    try {
        return format(new Date(dateStr), 'dd/MM/yyyy HH:mm', { locale: vi });
    } catch {
        return dateStr;
    }
}

export function truncate(str: string, maxLen: number): string {
    if (str.length <= maxLen) return str;
    return str.slice(0, maxLen) + '...';
}

import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function formatPrice(price, currency = 'تومان') {
    return `${Number(price).toLocaleString('fa-IR')} ${currency}`;
}

export function formatDate(date) {
    return new Date(date).toLocaleDateString('fa-IR');
}

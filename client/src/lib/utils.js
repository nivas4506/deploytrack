import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...inputs) => twMerge(clsx(inputs));
export const date = value => new Date(value).toLocaleString(undefined, { dateStyle:'medium', timeStyle:'short' });
export const label = value => ({ pending:'Pending', in_progress:'In progress', successful:'Successful', failed:'Failed', development:'Development', staging:'Staging', production:'Production' }[value] || value);

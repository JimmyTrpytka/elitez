-- Nové typy upozornění: pořadatel zrušil přihlášku / akreditaci médií
-- (samostatná migrace – nové hodnoty výčtu nejde použít ve stejné transakci)
alter type public.notification_type add value if not exists 'registration_cancelled_by_organizer';
alter type public.notification_type add value if not exists 'media_cancelled';

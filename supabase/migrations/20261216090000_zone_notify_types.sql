-- Nové typy upozornění pro zóny a platby registrace
-- (samostatná migrace – nové hodnoty výčtu nejde použít ve stejné transakci)
alter type public.notification_type add value if not exists 'registration_zone_offered';
alter type public.notification_type add value if not exists 'registration_offer_answered';
alter type public.notification_type add value if not exists 'registration_paid';

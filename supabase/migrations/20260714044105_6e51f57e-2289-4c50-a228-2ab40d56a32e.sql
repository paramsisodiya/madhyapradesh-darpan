-- Remove development/test data so production starts clean.
DELETE FROM public.editions;
DELETE FROM public.cities WHERE slug = 'bhopal';
DELETE FROM public.contact_submissions;
DELETE FROM public.user_roles;
DELETE FROM auth.users WHERE email IN ('admin@mpdarpan.test', 'admin2@mpdarpan.test');
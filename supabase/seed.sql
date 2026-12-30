-- Run AFTER you have signed up on the site with the owner account.
-- Makes that account an admin so /admin works.
update public.profiles set is_admin = true
where id = (select id from auth.users where lower(email) = lower('hello@workflowlabs.store'));

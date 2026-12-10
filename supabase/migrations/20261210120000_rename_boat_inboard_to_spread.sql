ALTER TABLE public.boat RENAME COLUMN inboard TO spread;

ALTER VIEW public.available_boats RENAME COLUMN inboard TO spread;

NOTIFY pgrst, 'reload schema';

INSERT INTO public.user (
  user_id,
  user_first_name,
  user_last_name,
  user_type,
  preferred_name,
  notes
)
VALUES
  (
    '00000000-0000-4000-8000-000000000001',
    'Riley',
    'Rower',
    'collegiate',
    'Riley',
    'Local seed fixture; not an auth account.'
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'Jordan',
    'Sculler',
    'junior',
    NULL,
    'Local seed fixture; not an auth account.'
  ),
  (
    '00000000-0000-4000-8000-000000000003',
    'Casey',
    'Coach',
    'master',
    NULL,
    'Local seed fixture; not an auth account.'
  )
ON CONFLICT (user_id) DO UPDATE SET
  user_first_name = EXCLUDED.user_first_name,
  user_last_name = EXCLUDED.user_last_name,
  user_type = EXCLUDED.user_type,
  preferred_name = EXCLUDED.preferred_name,
  notes = EXCLUDED.notes;

INSERT INTO public.coaches (coach_id)
VALUES ('00000000-0000-4000-8000-000000000003')
ON CONFLICT (coach_id) DO NOTHING;

INSERT INTO public.repairable_object (object_id, type)
VALUES
  (990001, 'boat'),
  (990002, 'boat'),
  (990003, 'boat'),
  (990004, 'erg'),
  (990005, 'erg')
ON CONFLICT (object_id) DO UPDATE SET type = EXCLUDED.type;

INSERT INTO public.boat (
  boat_id,
  name,
  min_weight,
  max_weight,
  make,
  year,
  seats,
  notes
)
VALUES
  (990001, 'LOCAL TEST - 8+', 150, 200, 'Fixture shell', 2025, 8, 'Local seed fixture.'),
  (990002, 'LOCAL TEST - 4+', 120, 180, 'Fixture shell', 2024, 4, 'Local seed fixture.'),
  (990003, 'LOCAL TEST - Double', 110, 160, 'Fixture shell', 2023, 2, 'Local seed fixture.')
ON CONFLICT (boat_id) DO UPDATE SET
  name = EXCLUDED.name,
  min_weight = EXCLUDED.min_weight,
  max_weight = EXCLUDED.max_weight,
  make = EXCLUDED.make,
  year = EXCLUDED.year,
  seats = EXCLUDED.seats,
  notes = EXCLUDED.notes,
  is_retired = false;

INSERT INTO public.ergs (
  erg_id,
  number,
  name,
  model,
  year,
  is_available,
  is_retired,
  notes
)
VALUES
  (990004, 9901, 'LOCAL TEST Erg 1', 'Concept2', 2024, true, false, 'Local seed fixture.'),
  (990005, 9902, 'LOCAL TEST Erg 2', 'Concept2', 2023, true, false, 'Local seed fixture.')
ON CONFLICT (erg_id) DO UPDATE SET
  number = EXCLUDED.number,
  name = EXCLUDED.name,
  model = EXCLUDED.model,
  year = EXCLUDED.year,
  is_available = EXCLUDED.is_available,
  is_retired = EXCLUDED.is_retired,
  notes = EXCLUDED.notes;

INSERT INTO public.check_out (
  check_out_id,
  object_id,
  user_id,
  time_out,
  time_in,
  notes
)
VALUES (
  990001,
  990001,
  '00000000-0000-4000-8000-000000000001',
  now() - interval '45 minutes',
  NULL,
  'Local seed fixture; active checkout.'
)
ON CONFLICT (check_out_id) DO UPDATE SET
  object_id = EXCLUDED.object_id,
  user_id = EXCLUDED.user_id,
  time_out = EXCLUDED.time_out,
  time_in = EXCLUDED.time_in,
  notes = EXCLUDED.notes;

INSERT INTO public.additional_rower (check_out_id, additional_rower_id)
VALUES (990001, '00000000-0000-4000-8000-000000000002')
ON CONFLICT (check_out_id, additional_rower_id) DO NOTHING;

INSERT INTO public.repair (
  repair_id,
  date,
  data,
  object_id,
  user_id,
  repair_type,
  is_usable,
  notes,
  status
)
VALUES (
  990001,
  now() - interval '1 day',
  'Inspect port-side rigger.',
  990003,
  '00000000-0000-4000-8000-000000000003',
  'Rigging',
  true,
  'Local seed fixture; safe to edit or delete.',
  'in_progress'
)
ON CONFLICT (repair_id) DO UPDATE SET
  date = EXCLUDED.date,
  data = EXCLUDED.data,
  object_id = EXCLUDED.object_id,
  user_id = EXCLUDED.user_id,
  repair_type = EXCLUDED.repair_type,
  is_usable = EXCLUDED.is_usable,
  notes = EXCLUDED.notes,
  status = EXCLUDED.status;

SELECT setval(
  pg_get_serial_sequence('public.repairable_object', 'object_id')::regclass,
  (SELECT max(object_id) FROM public.repairable_object),
  true
);
SELECT setval(
  pg_get_serial_sequence('public.boat', 'boat_id')::regclass,
  (SELECT max(boat_id) FROM public.boat),
  true
);
SELECT setval(
  pg_get_serial_sequence('public.ergs', 'erg_id')::regclass,
  (SELECT max(erg_id) FROM public.ergs),
  true
);
SELECT setval(
  pg_get_serial_sequence('public.check_out', 'check_out_id')::regclass,
  (SELECT max(check_out_id) FROM public.check_out),
  true
);
SELECT setval(
  pg_get_serial_sequence('public.additional_rower', 'check_out_id')::regclass,
  (SELECT max(check_out_id) FROM public.additional_rower),
  true
);
SELECT setval(
  pg_get_serial_sequence('public.repair', 'repair_id')::regclass,
  (SELECT max(repair_id) FROM public.repair),
  true
);

DO $$
DECLARE
  object_id_sequence text;
  max_object_id bigint;
  sequence_last_value bigint;
  sequence_is_called boolean;
BEGIN
  LOCK TABLE public.repairable_object IN ACCESS EXCLUSIVE MODE;

  object_id_sequence := pg_get_serial_sequence(
    'public.repairable_object',
    'object_id'
  );

  IF object_id_sequence IS NULL THEN
    RAISE EXCEPTION
      'No sequence is associated with public.repairable_object.object_id';
  END IF;

  SELECT MAX(object_id)
  INTO max_object_id
  FROM public.repairable_object;

  EXECUTE format(
    'SELECT last_value, is_called FROM %s',
    object_id_sequence
  )
  INTO sequence_last_value, sequence_is_called;

  IF max_object_id IS NOT NULL
    AND (
      max_object_id > sequence_last_value
      OR (NOT sequence_is_called AND max_object_id >= sequence_last_value)
    )
  THEN
    PERFORM setval(object_id_sequence::regclass, max_object_id, true);
  END IF;
END;
$$;

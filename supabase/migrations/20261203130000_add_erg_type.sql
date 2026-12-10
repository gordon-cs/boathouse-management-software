DO $$
BEGIN
  CREATE TYPE "public"."erg_type" AS ENUM ('ski_erg', 'row_erg', 'bike_erg');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$$;

ALTER TABLE "public"."ergs"
  ADD COLUMN IF NOT EXISTS "type" "public"."erg_type";

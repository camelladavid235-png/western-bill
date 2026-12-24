CREATE OR REPLACE FUNCTION public.create_customer_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_account_number text;
BEGIN
  LOOP
    v_account_number :=
      (1000000000 + floor(random() * 9000000000)::bigint)::text;

    BEGIN
      INSERT INTO public.profiles (
        id, full_name, email, account_number,
        balance, account_status, country, language
      )
      VALUES (
        NEW.id,
        NEW.raw_user_meta_data->>'full_name',
        NEW.email,
        v_account_number,
        0,
        'Active',
        NEW.raw_user_meta_data->>'country',
        NEW.raw_user_meta_data->>'language'
      )
      ON CONFLICT (id) DO NOTHING;

      EXIT;
    EXCEPTION
      WHEN unique_violation THEN
        CONTINUE;
    END;
  END LOOP;

  RETURN NEW;
END;
$function$;

DO $$
DECLARE
  v_customer RECORD;
  v_new_number TEXT;
BEGIN
  FOR v_customer IN
    SELECT id
    FROM public.profiles
    WHERE account_number !~ '^[0-9]{10}$'
  LOOP
    LOOP
      v_new_number :=
        (1000000000 + floor(random() * 9000000000)::bigint)::text;

      BEGIN
        UPDATE public.profiles
        SET account_number = v_new_number
        WHERE id = v_customer.id;

        EXIT;
      EXCEPTION
        WHEN unique_violation THEN
          CONTINUE;
      END;
    END LOOP;
  END LOOP;
END $$;
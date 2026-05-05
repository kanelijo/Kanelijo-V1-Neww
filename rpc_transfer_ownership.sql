CREATE OR REPLACE FUNCTION transfer_room_ownership(
    p_room_id UUID,
    p_new_owner_id UUID
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_current_owner_id UUID;
    v_caller_uid UUID;
    v_caller_role TEXT;
BEGIN
    -- Get the UID of the user calling the function
    v_caller_uid := auth.uid();
    
    -- If no user is logged in, throw error
    IF v_caller_uid IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Check if the caller is an admin
    SELECT role INTO v_caller_role FROM profiles WHERE id = v_caller_uid;

    -- Get the current owner of the room
    SELECT owner_id INTO v_current_owner_id FROM rooms WHERE id = p_room_id;
    
    IF v_current_owner_id IS NULL THEN
        RAISE EXCEPTION 'Room not found';
    END IF;

    -- Verify permission: caller must be the current owner OR an admin
    IF v_current_owner_id != v_caller_uid AND (v_caller_role IS NULL OR v_caller_role != 'admin') THEN
        RAISE EXCEPTION 'Not authorized to transfer this room';
    END IF;

    -- Proceed to update
    UPDATE rooms SET owner_id = p_new_owner_id WHERE id = p_room_id;
END;
$$;

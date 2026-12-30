-- Rename service_district to service_ward to match Vietnam 2-tier province/ward addresses.
ALTER TABLE booking_details
    RENAME COLUMN service_district TO service_ward;

-- นำ SQL นี้ไปใส่ใน custom migration หลังสร้าง initial migration แล้ว
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Reservation"
ADD CONSTRAINT "reservation_valid_time_range"
CHECK ("startsAt" < "endsAt");

ALTER TABLE "Reservation"
ADD CONSTRAINT "reservation_no_overlap"
EXCLUDE USING gist (
  "roomId" WITH =,
  tstzrange("startsAt", "endsAt", '[)') WITH &&
)
WHERE ("state" = 'ACTIVE');

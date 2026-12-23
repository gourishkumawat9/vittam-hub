-- The VittamHub admin can suspend an abusive account (modules/admin). Nullable, so every existing account stays active.
ALTER TABLE "users" ADD COLUMN "suspendedAt" TIMESTAMP(3),
ADD COLUMN "suspendedReason" TEXT;

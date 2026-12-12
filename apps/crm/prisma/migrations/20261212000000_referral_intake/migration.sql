CREATE TYPE "ReferralRole" AS ENUM ('founder', 'tester');
CREATE TYPE "ReferralStatus" AS ENUM ('signed_up', 'setup_completed');

CREATE TABLE "referral_signups" (
    "org_id" UUID NOT NULL,
    "referee_id" VARCHAR(255) NOT NULL,
    "referral_id" VARCHAR(255) NOT NULL,
    "referrer_id" VARCHAR(255) NOT NULL,
    "referee_email" VARCHAR(254) NOT NULL,
    "role" "ReferralRole" NOT NULL,
    "status" "ReferralStatus" NOT NULL,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "referral_signups_pkey" PRIMARY KEY ("org_id", "referee_id"),
    CONSTRAINT "referral_signups_org_id_fkey" FOREIGN KEY ("org_id")
        REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "referral_signups_no_self_referral" CHECK ("referrer_id" <> "referee_id")
);

CREATE INDEX "referral_signups_org_id_occurred_at_referee_id_idx"
    ON "referral_signups"("org_id", "occurred_at", "referee_id");

CREATE TABLE "referral_event_receipts" (
    "event_id" VARCHAR(255) NOT NULL,
    "payload_hash" CHAR(64) NOT NULL,
    CONSTRAINT "referral_event_receipts_pkey" PRIMARY KEY ("event_id")
);

-- Only the CRM backend may read or write these tables.
ALTER TABLE "referral_signups" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "referral_event_receipts" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "referral_signups", "referral_event_receipts" FROM PUBLIC;

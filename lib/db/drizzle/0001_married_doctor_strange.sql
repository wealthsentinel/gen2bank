ALTER TYPE "public"."audit_event_type" ADD VALUE 'RISK_ASSESSMENT_CREATED' BEFORE 'DOCUMENT_UPLOADED';--> statement-breakpoint
ALTER TABLE "risk_assessments" ALTER COLUMN "responses_json" SET DATA TYPE jsonb USING responses_json::jsonb;--> statement-breakpoint
ALTER TABLE "risk_assessments" ALTER COLUMN "assigned_risk_band" DROP NOT NULL;
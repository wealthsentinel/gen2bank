CREATE TYPE "public"."account_type" AS ENUM('ISA', 'GIA', 'SIPP', 'JISA', 'LISA', 'BOND', 'PENSION', 'OFFSHORE', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."audit_event_type" AS ENUM('USER_CREATED', 'USER_UPDATED', 'USER_DELETED', 'LOGIN', 'LOGOUT', 'PASSWORD_CHANGED', 'PROFILE_UPDATED', 'ACCOUNT_CREATED', 'ACCOUNT_UPDATED', 'PORTFOLIO_CREATED', 'PORTFOLIO_UPDATED', 'RISK_ASSESSMENT_COMPLETED', 'DOCUMENT_UPLOADED', 'ADMIN_ACTION', 'SIGN_UP_SUCCESS', 'SIGN_UP_DUPLICATE_EMAIL', 'SIGN_IN_SUCCESS', 'SIGN_IN_FAILURE', 'SIGN_OUT', 'UNAUTHORIZED_ROUTE_ATTEMPT', 'ROLE_DENIED', 'ACCOUNT_LOCKED', 'ONBOARDING_STEP_COMPLETED', 'ONBOARDING_SUBMITTED');--> statement-breakpoint
CREATE TYPE "public"."risk_band" AS ENUM('VERY_LOW', 'LOW', 'MEDIUM_LOW', 'MEDIUM', 'MEDIUM_HIGH', 'HIGH', 'VERY_HIGH');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('SUPER_ADMIN', 'ADMIN', 'ADVISER', 'CLIENT', 'READ_ONLY');--> statement-breakpoint
CREATE TYPE "public"."annual_income_band" AS ENUM('UNDER_30K', '30K_60K', '60K_100K', '100K_200K', 'OVER_200K');--> statement-breakpoint
CREATE TYPE "public"."experience_level" AS ENUM('NONE', 'LIMITED', 'MODERATE', 'SUBSTANTIAL', 'EXTENSIVE');--> statement-breakpoint
CREATE TYPE "public"."liquid_assets_band" AS ENUM('UNDER_50K', '50K_100K', '100K_250K', '250K_500K', 'OVER_500K');--> statement-breakpoint
CREATE TYPE "public"."net_worth_band" AS ENUM('UNDER_100K', '100K_250K', '250K_500K', '500K_1M', '1M_2M', 'OVER_2M');--> statement-breakpoint
CREATE TYPE "public"."onboarding_status" AS ENUM('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."portfolio_size_band" AS ENUM('UNDER_50K', '50K_250K', '250K_500K', '500K_1M', 'OVER_1M', 'PREFER_NOT_TO_SAY');--> statement-breakpoint
CREATE TYPE "public"."time_horizon" AS ENUM('UNDER_3_YEARS', '3_TO_5_YEARS', '5_TO_10_YEARS', 'OVER_10_YEARS');--> statement-breakpoint
CREATE TYPE "public"."years_investing" AS ENUM('NONE', 'UNDER_2', '2_TO_5', '5_TO_10', 'OVER_10');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"role" "user_role" DEFAULT 'CLIENT' NOT NULL,
	"password_hash" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"email_verified_at" timestamp with time zone,
	"failed_login_count" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"phone" text,
	"date_of_birth" date,
	"national_insurance_number" text,
	"address_line_1" text,
	"address_line_2" text,
	"city" text,
	"postcode" text,
	"country" text DEFAULT 'GB' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "organisations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"registration_number" text,
	"fca_reference" text,
	"website_url" text,
	"address_line_1" text,
	"address_line_2" text,
	"city" text,
	"postcode" text,
	"country" text DEFAULT 'GB' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organisations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"organisation_id" uuid,
	"account_type" "account_type" NOT NULL,
	"account_number" text NOT NULL,
	"display_name" text,
	"currency" text DEFAULT 'GBP' NOT NULL,
	"current_value" numeric(18, 2) DEFAULT '0',
	"is_active" boolean DEFAULT true NOT NULL,
	"opened_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounts_account_number_unique" UNIQUE("account_number")
);
--> statement-breakpoint
CREATE TABLE "portfolios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"account_id" uuid,
	"name" text NOT NULL,
	"description" text,
	"target_risk_band" "risk_band" DEFAULT 'MEDIUM' NOT NULL,
	"benchmark_name" text,
	"target_allocation_json" text,
	"current_value_gbp" numeric(18, 2) DEFAULT '0',
	"inception_date" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "risk_assessments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"responses_json" text,
	"raw_score" integer,
	"assigned_risk_band" "risk_band" NOT NULL,
	"adviser_override_risk_band" "risk_band",
	"adviser_override_reason" text,
	"is_current_version" boolean DEFAULT true NOT NULL,
	"completed_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_user_id" uuid,
	"subject_user_id" uuid,
	"event_type" "audit_event_type" NOT NULL,
	"resource_type" text,
	"resource_id" text,
	"metadata" jsonb,
	"ip_address" "inet",
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token" text NOT NULL,
	"user_agent" text,
	"ip_address" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"mfa_verified" boolean DEFAULT false NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "declaration_consents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"onboarding_profile_id" uuid NOT NULL,
	"confirmed_accuracy" boolean DEFAULT false NOT NULL,
	"acknowledged_risk" boolean DEFAULT false NOT NULL,
	"consented_to_terms" boolean DEFAULT false NOT NULL,
	"consented_to_data_processing" boolean DEFAULT false NOT NULL,
	"confirmed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "declaration_consents_onboarding_profile_id_unique" UNIQUE("onboarding_profile_id")
);
--> statement-breakpoint
CREATE TABLE "financial_situations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"onboarding_profile_id" uuid NOT NULL,
	"net_worth_band" "net_worth_band",
	"annual_income_band" "annual_income_band",
	"liquid_assets_band" "liquid_assets_band",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "financial_situations_onboarding_profile_id_unique" UNIQUE("onboarding_profile_id")
);
--> statement-breakpoint
CREATE TABLE "investment_experiences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"onboarding_profile_id" uuid NOT NULL,
	"years_investing" "years_investing",
	"experience_equities" "experience_level",
	"experience_bonds" "experience_level",
	"experience_funds" "experience_level",
	"experience_derivatives" "experience_level",
	"total_portfolio_size" "portfolio_size_band",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "investment_experiences_onboarding_profile_id_unique" UNIQUE("onboarding_profile_id")
);
--> statement-breakpoint
CREATE TABLE "investment_objectives" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"onboarding_profile_id" uuid NOT NULL,
	"time_horizon" time_horizon,
	"primary_goal" text,
	"purpose_of_investing" text,
	"risk_tolerance_self_assessment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "investment_objectives_onboarding_profile_id_unique" UNIQUE("onboarding_profile_id")
);
--> statement-breakpoint
CREATE TABLE "onboarding_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "onboarding_status" DEFAULT 'DRAFT' NOT NULL,
	"current_step" integer DEFAULT 1 NOT NULL,
	"legal_first_name" text,
	"legal_last_name" text,
	"date_of_birth" date,
	"nationality" text,
	"residence_country" text,
	"tax_residency_country" text,
	"tax_identification_number" text,
	"is_us_person" boolean,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "onboarding_profiles_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "source_of_wealth" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"onboarding_profile_id" uuid NOT NULL,
	"source_employment" boolean DEFAULT false NOT NULL,
	"source_business_ownership" boolean DEFAULT false NOT NULL,
	"source_inheritance" boolean DEFAULT false NOT NULL,
	"source_investments" boolean DEFAULT false NOT NULL,
	"source_other" boolean DEFAULT false NOT NULL,
	"source_other_description" text,
	"wealth_narrative" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "source_of_wealth_onboarding_profile_id_unique" UNIQUE("onboarding_profile_id")
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_assessments" ADD CONSTRAINT "risk_assessments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_subject_user_id_users_id_fk" FOREIGN KEY ("subject_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "declaration_consents" ADD CONSTRAINT "declaration_consents_onboarding_profile_id_onboarding_profiles_id_fk" FOREIGN KEY ("onboarding_profile_id") REFERENCES "public"."onboarding_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_situations" ADD CONSTRAINT "financial_situations_onboarding_profile_id_onboarding_profiles_id_fk" FOREIGN KEY ("onboarding_profile_id") REFERENCES "public"."onboarding_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "investment_experiences" ADD CONSTRAINT "investment_experiences_onboarding_profile_id_onboarding_profiles_id_fk" FOREIGN KEY ("onboarding_profile_id") REFERENCES "public"."onboarding_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "investment_objectives" ADD CONSTRAINT "investment_objectives_onboarding_profile_id_onboarding_profiles_id_fk" FOREIGN KEY ("onboarding_profile_id") REFERENCES "public"."onboarding_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "onboarding_profiles" ADD CONSTRAINT "onboarding_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "source_of_wealth" ADD CONSTRAINT "source_of_wealth_onboarding_profile_id_onboarding_profiles_id_fk" FOREIGN KEY ("onboarding_profile_id") REFERENCES "public"."onboarding_profiles"("id") ON DELETE cascade ON UPDATE no action;
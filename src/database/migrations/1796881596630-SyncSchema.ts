import { MigrationInterface, QueryRunner } from "typeorm";

export class SyncSchema1796881596630 implements MigrationInterface {
    name = 'SyncSchema1796881596630'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "companies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(255) NOT NULL, "nit" character varying(100), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_3dacbb3eb4f095e29372ff8e131" UNIQUE ("name"), CONSTRAINT "UQ_ed61d4dcafb6fe0f595f5e0cbd0" UNIQUE ("nit"), CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "batches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "batch_number" character varying(50) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "company_id" uuid, CONSTRAINT "UQ_edceea1d666ec1d1aa0b35d66b0" UNIQUE ("batch_number", "company_id"), CONSTRAINT "PK_55e7ff646e969b61d37eea5be7a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."batch_stages_stage_type_enum" AS ENUM('pre-nursery', 'growing', 'finishing')`);
        await queryRunner.query(`CREATE TYPE "public"."batch_stages_status_enum" AS ENUM('pending', 'in_progress', 'completed')`);
        await queryRunner.query(`CREATE TABLE "batch_stages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "stage_type" "public"."batch_stages_stage_type_enum" NOT NULL DEFAULT 'pre-nursery', "start_date" date NOT NULL, "end_date" date, "number_of_weeks" integer NOT NULL, "initial_pigs" integer NOT NULL, "initial_batch_weight" numeric(10,2) NOT NULL, "final_batch_weight" numeric(10,2), "initial_pig_weight" numeric(10,2) NOT NULL, "final_pig_weight" numeric(10,2), "status" "public"."batch_stages_status_enum" NOT NULL DEFAULT 'pending', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "batch_id" uuid, CONSTRAINT "PK_ebf6939fb1bc88f2bbee027023b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "daily_meals" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "date" date NOT NULL, "feed_kg" numeric(10,2) NOT NULL DEFAULT '0', "mortality" integer NOT NULL DEFAULT '0', "observations" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "batch_stage_id" uuid, CONSTRAINT "UQ_38dd60d568b991fb3b775ab57de" UNIQUE ("batch_stage_id", "date"), CONSTRAINT "PK_9a2dd912a909dabfb8652afdbb8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "users" ADD "company_id" uuid`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_7ae6334059289559722437bcc1c" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "batches" ADD CONSTRAINT "FK_31dccdad175084f9483dff0216f" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "batch_stages" ADD CONSTRAINT "FK_2346da30cb61712eb0efc7b52a4" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "daily_meals" ADD CONSTRAINT "FK_ef9368ee072b925b428f3d986c7" FOREIGN KEY ("batch_stage_id") REFERENCES "batch_stages"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "daily_meals" DROP CONSTRAINT "FK_ef9368ee072b925b428f3d986c7"`);
        await queryRunner.query(`ALTER TABLE "batch_stages" DROP CONSTRAINT "FK_2346da30cb61712eb0efc7b52a4"`);
        await queryRunner.query(`ALTER TABLE "batches" DROP CONSTRAINT "FK_31dccdad175084f9483dff0216f"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_7ae6334059289559722437bcc1c"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "company_id"`);
        await queryRunner.query(`DROP TABLE "daily_meals"`);
        await queryRunner.query(`DROP TABLE "batch_stages"`);
        await queryRunner.query(`DROP TYPE "public"."batch_stages_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."batch_stages_stage_type_enum"`);
        await queryRunner.query(`DROP TABLE "batches"`);
        await queryRunner.query(`DROP TABLE "companies"`);
    }

}

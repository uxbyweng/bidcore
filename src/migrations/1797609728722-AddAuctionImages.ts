import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAuctionImages1797609728722 implements MigrationInterface {
    name = 'AddAuctionImages1797609728722'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "auction_images" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "auctionId" uuid NOT NULL, "position" integer NOT NULL DEFAULT '0', "data" bytea NOT NULL, "contentType" character varying(50) NOT NULL, "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_1b7b7e867d9324d9594d1b3ec19" UNIQUE ("auctionId", "position"), CONSTRAINT "PK_bae8b5ac61d375e4601a9f2bd77" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "auction_images" ADD CONSTRAINT "FK_dece82d9754f806b448f5364f90" FOREIGN KEY ("auctionId") REFERENCES "auctions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auction_images" DROP CONSTRAINT "FK_dece82d9754f806b448f5364f90"`);
        await queryRunner.query(`DROP TABLE "auction_images"`);
    }

}

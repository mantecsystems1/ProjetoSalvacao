using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BibliaOnline.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddBibleVersionLicenseMetadata : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "AllowCommercialUse",
                table: "bible_versions",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "AllowDerivatives",
                table: "bible_versions",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "AttributionRequired",
                table: "bible_versions",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "CopyrightNotice",
                table: "bible_versions",
                type: "character varying(2048)",
                maxLength: 2048,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ImportedAtUtc",
                table: "bible_versions",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "LicenseName",
                table: "bible_versions",
                type: "character varying(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "LicenseUrl",
                table: "bible_versions",
                type: "character varying(512)",
                maxLength: 512,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "ShareAlikeRequired",
                table: "bible_versions",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "SourceName",
                table: "bible_versions",
                type: "character varying(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SourceUrl",
                table: "bible_versions",
                type: "character varying(512)",
                maxLength: 512,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AllowCommercialUse",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "AllowDerivatives",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "AttributionRequired",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "CopyrightNotice",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "ImportedAtUtc",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "LicenseName",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "LicenseUrl",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "ShareAlikeRequired",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "SourceName",
                table: "bible_versions");

            migrationBuilder.DropColumn(
                name: "SourceUrl",
                table: "bible_versions");
        }
    }
}

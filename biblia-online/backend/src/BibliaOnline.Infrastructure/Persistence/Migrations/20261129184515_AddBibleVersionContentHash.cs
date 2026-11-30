using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BibliaOnline.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddBibleVersionContentHash : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ContentHash",
                table: "bible_versions",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ContentHash",
                table: "bible_versions");
        }
    }
}

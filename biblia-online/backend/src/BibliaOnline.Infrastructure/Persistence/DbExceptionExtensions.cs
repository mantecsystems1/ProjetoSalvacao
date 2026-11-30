using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace BibliaOnline.Infrastructure.Persistence;

internal static class DbExceptionExtensions
{
    private const string PostgresUniqueViolation = "23505";
    private const int SqliteConstraintViolation = 19;

    /// <summary>Verdadeiro quando o erro veio de um índice único (PostgreSQL em produção, SQLite nos testes).</summary>
    public static bool IsUniqueViolation(this DbUpdateException ex) =>
        ex.InnerException switch
        {
            PostgresException pg => pg.SqlState == PostgresUniqueViolation,
            System.Data.Common.DbException db when db.GetType().Name == "SqliteException" =>
                (int)(db.GetType().GetProperty("SqliteErrorCode")?.GetValue(db) ?? 0) == SqliteConstraintViolation,
            _ => false
        };
}

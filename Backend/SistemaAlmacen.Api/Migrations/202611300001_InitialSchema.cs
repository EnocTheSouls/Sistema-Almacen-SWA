using FluentMigrator;

namespace SistemaAlmacen.Api.Migrations;

[Migration(202611300001)]
public class InitialSchema : Migration
{
    public override void Up()
    {
        // The initial schema is already defined in SQL/almacen_db_v5_completo.sql
        // This migration serves as the baseline marker for FluentMigrator
        // All tables, indexes, and constraints are created by the SQL script
        
        Execute.Sql(@"
            -- Ensure migration version table exists (FluentMigrator creates this automatically)
            -- This migration is a placeholder to establish the baseline
        ");
    }

    public override void Down()
    {
        // Baseline migration cannot be rolled back
        throw new InvalidOperationException("Baseline migration cannot be rolled back");
    }
}
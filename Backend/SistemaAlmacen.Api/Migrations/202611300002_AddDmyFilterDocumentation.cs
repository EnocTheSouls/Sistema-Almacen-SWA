using FluentMigrator;

namespace SistemaAlmacen.Api.Migrations;

[Migration(202611300002)]
public class AddDmyFilterToViews : Migration
{
    public override void Up()
    {
        // This migration documents the DMY filter added to plan_diario queries
        // The actual filter is implemented in PlanDiarioRepository.cs queries
        // No schema changes needed - this is a query-level filter
        
        Execute.Sql(@"
            -- DMY filter documentation migration
            -- Filter: WHERE UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%DMY%'
            --         AND UPPER(TRIM(COALESCE(m.numero_parte_material, ''))) NOT LIKE '%DMY%'
            -- Applied to 7 queries in PlanDiarioRepository.cs
        ");
    }

    public override void Down()
    {
        // No schema changes to roll back
    }
}
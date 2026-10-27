namespace SistemaAlmacen.Api.Features.PlanDiario;

public sealed class SolicitarPosposicionDto
{
    public long IdBomDetalle { get; set; }

    public DateTime FechaSurtido { get; set; }

    public string Proyecto { get; set; } =
        string.Empty;

    public string Familia { get; set; } =
        string.Empty;

    public string Causa { get; set; } =
        string.Empty;

    public string Prioridad { get; set; } =
        "NORMAL";

    public string? Observaciones { get; set; }

    public int IdUsuario { get; set; }
}

public sealed class ResolverPosposicionDto
{
    public long IdPosposicion { get; set; }

    public string Accion { get; set; } =
        string.Empty;

    public string? Comentario { get; set; }

    public int IdUsuario { get; set; }
}

public sealed class ReactivarPosposicionDto
{
    public long IdPosposicion { get; set; }

    public string? Comentario { get; set; }

    public int IdUsuario { get; set; }
}

public sealed class ResultadoPosposicionDto
{
    public bool Exitoso { get; set; }

    public string Mensaje { get; set; } =
        string.Empty;

    public long? IdPosposicion { get; set; }

    public long? IdBomDetalle { get; set; }

    public int? IdMaterial { get; set; }

    public string? NumeroParte { get; set; }

    public string? Causa { get; set; }

    public string? Prioridad { get; set; }

    public string? Estado { get; set; }

    public string? Solicitante { get; set; }

    public string? ResponsableResolucion { get; set; }

    public DateTime? FechaSolicitud { get; set; }

    public DateTime? FechaResolucion { get; set; }
}

public sealed class PosposicionPendienteDto
{
    public long IdPosposicion { get; set; }

    public DateTime FechaSurtido { get; set; }

    public long IdBomDetalle { get; set; }

    public int IdMaterial { get; set; }

    public string NumeroParte { get; set; } =
        string.Empty;

    public string Descripcion { get; set; } =
        string.Empty;

    public string Proyecto { get; set; } =
        string.Empty;

    public string Familia { get; set; } =
        string.Empty;

    public string Causa { get; set; } =
        string.Empty;

    public string Prioridad { get; set; } =
        string.Empty;

    public string Estado { get; set; } =
        string.Empty;

    public string? Observaciones { get; set; }

    public int IdUsuarioSolicita { get; set; }

    public string Solicitante { get; set; } =
        string.Empty;

    public DateTime FechaSolicitud { get; set; }
}
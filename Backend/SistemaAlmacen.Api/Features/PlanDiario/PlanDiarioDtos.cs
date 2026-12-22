namespace SistemaAlmacen.Api.Features.PlanDiario;

public sealed class EscaneoPlanDiarioDto
{
    public long IdBomDetalle { get; set; }

    public string SerialKit { get; set; } = string.Empty;

    public string Proyecto { get; set; } = string.Empty;

    public string Familia { get; set; } = string.Empty;

    public DateTime FechaSurtido { get; set; }

    public DateTime FechaProduccion { get; set; }
    public int IdUsuario { get; set; }

    public string? TipoEntrega { get; set; }

    public decimal? CantidadRollos { get; set; }

    public bool ModoPrueba { get; set; }


}
public sealed class ResultadoEscaneoDto
{
    public bool Exitoso { get; set; }

    public string Mensaje { get; set; } =
        string.Empty;
    public long? IdBomDetalle
    {
        get;
        set;
    }

    public long? IdMaterialKit { get; set; }

    public long? IdRequerimiento { get; set; }

    public int? IdMaterial { get; set; }

    public string? NumeroParte { get; set; }

    public string? SerialKit { get; set; }

    public string? NumeroRequisicion { get; set; }

    public DateTime? FechaOrden { get; set; }

    public decimal? CantidadDisponible { get; set; }

    public decimal? CantidadConsumida { get; set; }

    public decimal? CantidadRestanteKit { get; set; }

    public decimal? PlanDiario { get; set; }

    public decimal? Consumido { get; set; }

    public decimal? Pendiente { get; set; }

    public decimal? EnLinea { get; set; }

    public decimal? SobranteAnterior { get; set; }

    public decimal? ExcedenteKitHoy { get; set; }

    public decimal? CantidadReportada
    {
        get;
        set;
    }
    // Indica si el material utiliza conversión
    // entre metros y rollos.
    public bool EsTape
    {
        get;
        set;
    }

    public string TipoControl
    {
        get;
        set;
    } = "UNIDAD";

    public string UnidadPlan
    {
        get;
        set;
    } = "UNIDAD";

    public string UnidadSurtido
    {
        get;
        set;
    } = "UNIDAD";

    public decimal? MetrosPorRollo
    {
        get;
        set;
    }

    public decimal? RollosPorCajaReferencia
    {
        get;
        set;
    }

    public decimal? RollosDisponibles
    {
        get;
        set;
    }

    public decimal? RollosRequeridos
    {
        get;
        set;
    }

    public decimal? RollosPendientes
    {
        get;
        set;
    }

    public decimal? RollosEntregados
    {
        get;
        set;
    }

    public decimal? RollosAplicados
    {
        get;
        set;
    }

    public decimal? RollosRestantesKit
    {
        get;
        set;
    }

    public decimal? RollosExcedenteLinea
    {
        get;
        set;
    }

    public decimal? MetrosAplicadosPlan
    {
        get;
        set;
    }

    public decimal? MetrosExcedenteLinea
    {
        get;
        set;
    }

    public bool PermiteEntregaCompleta
    {
        get;
        set;
    }

    public bool PermiteEntregaParcial
    {
        get;
        set;
    }

    public bool RequiereSeleccionTipoEntrega
    {
        get;
        set;
    }
}

public sealed class MaterialPlanDiarioDto
{
    public long IdBomDetalle
    {
        get;
        set;
    }

    public long IdPlanSemanal
    {
        get;
        set;
    }

    public int IdArnes
    {
        get;
        set;
    }

    public string NumeroArnes
    {
        get;
        set;
    } = string.Empty;

    public string NivelDiseno
    {
        get;
        set;
    } = string.Empty;

    public int IdMaterial
    {
        get;
        set;
    }

    public string NumeroParte
    {
        get;
        set;
    } = string.Empty;

    public string Descripcion
    {
        get;
        set;
    } = string.Empty;

    public decimal PlanDiario
    {
        get;
        set;
    }

    public decimal Consumido
    {
        get;
        set;
    }

    public decimal Pendiente
    {
        get;
        set;
    }

    public bool YaEscaneado
    {
        get;
        set;
    }

    public decimal CantidadEscaneada
    {
        get;
        set;
    }

    public decimal EnLinea
    {
        get;
        set;
    }

    public decimal MaterialEnLinea
    {
        get;
        set;
    }

    public string? KitEnLinea
    {
        get;
        set;
    }

    public bool SinKitPics
    {
        get;
        set;
    }

    public bool EsTape
    {
        get;
        set;
    }

    public string TipoControl
    {
        get;
        set;
    } = "UNIDAD";

    public string UnidadPlan
    {
        get;
        set;
    } = "UNIDAD";

    public string UnidadSurtido
    {
        get;
        set;
    } = "UNIDAD";

    public decimal? MetrosPorRollo
    {
        get;
        set;
    }

    public decimal? RollosPorCajaReferencia
    {
        get;
        set;
    }

    public decimal? RollosRequeridos
    {
        get;
        set;
    }

    public decimal? RollosConsumidos
    {
        get;
        set;
    }

    public decimal? RollosPendientes
    {
        get;
        set;
    }

    public decimal? RollosEnLinea
    {
        get;
        set;
    }

    public decimal? MetrosEquivalentesEnLinea
    {
        get;
        set;
    }

    public long? IdPosposicion
    {
        get;
        set;
    }

    public string? EstadoPosposicion
    {
        get;
        set;
    }

    public string? CausaPosposicion
    {
        get;
        set;
    }

    public string? PrioridadPosposicion
    {
        get;
        set;
    }

    public bool Pospuesto
    {
        get;
        set;
    }

    public bool PosposicionPendiente
    {
        get;
        set;
    }

    public List<SerialSurtidoDto> SerialesSurtidos
    {
        get;
        set;
    } = [];

    public DateTime? FechaAutorizacion
    {
        get;
        set;
    }

    public string GenericCode
    {
        get;
        set;
    } = string.Empty;

    public bool ProgramadoHoy
    {
        get;
        set;
    }

    public decimal SaldoDisponibleInicio { get; set; }

    public decimal CubiertoConSaldoAnterior { get; set; }

    public decimal AplicadoConKitsNuevos { get; set; }

    public decimal TotalCubierto { get; set; }

    public decimal SobranteEnLinea { get; set; }

    public decimal SobranteAnterior { get; set; }

    public decimal ExcedenteKitHoy { get; set; }

    public string Estado { get; set; } = string.Empty;
}

public sealed class RegistrarIncidenciaPlanDiarioDto
{
    public long IdBomDetalle
    {
        get;
        set;
    }

    public string Proyecto
    {
        get;
        set;
    } = string.Empty;

    public string Familia
    {
        get;
        set;
    } = string.Empty;

    public DateTime FechaSurtido
    {
        get;
        set;
    }

    public DateTime FechaProduccion
    {
        get;
        set;
    }

    public int IdUsuario
    {
        get;
        set;
    }

    public string? Observaciones
    {
        get;
        set;
    }
}

public sealed class DisponibilidadPicsDto
{
    public bool Disponible
    {
        get;
        set;
    }

    public int CantidadKits
    {
        get;
        set;
    }

    public decimal CantidadDisponible
    {
        get;
        set;
    }
    public string Estado
    {
        get;
        set;
    } = "AGOTADO";

    public string Mensaje
    {
        get;
        set;
    } = string.Empty;

}


public sealed class FechaDisponiblePlanDiarioDto
{
    public DateTime Fecha
    {
        get;
        set;
    }

    public int MaterialesProgramados
    {
        get;
        set;
    }

    public int MaterialesDisponibles
    {
        get;
        set;
    }

    public int MaterialesSinPics
    {
        get;
        set;
    }

    public string Estado
    {
        get;
        set;
    } = string.Empty;
}

public sealed class RegistrarSerialAlternativoDto
{
    public long IdBomDetalle
    {
        get;
        set;
    }

    public string Proyecto
    {
        get;
        set;
    } = string.Empty;

    public string Familia
    {
        get;
        set;
    } = string.Empty;

    public DateTime FechaSurtido
    {
        get;
        set;
    }

    public DateTime FechaProduccion { 
        get;
        set;
    }

    public string SerialReferencia
    {
        get;
        set;
    } = string.Empty;

    public int IdUsuario
    {
        get;
        set;
    }

    public string? Observaciones
    {
        get;
        set;
    }
    public decimal Cantidad
    {
        get;
        set;
    }


}
public sealed class SurtirTapeDto
{
    public long IdBomDetalle
    {
        get;
        set;
    }

    public string NumeroParte
    {
        get;
        set;
    } = string.Empty;

    public DateTime FechaSurtido
    {
        get;
        set;
    }
    

    public string Proyecto
    {
        get;
        set;
    } = string.Empty;

    public string Familia
    {
        get;
        set;
    } = string.Empty;

    public int IdUsuario
    {
        get;
        set;
    }

    public bool ModoPrueba
    {
        get;
        set;
    }
}

public sealed class SerialSurtidoDto
{
    public string SerialKit
    {
        get;
        set;
    } = string.Empty;

    // Cantidad aplicada al plan diario.
    public decimal CantidadConsumida
    {
        get;
        set;
    }

    // Cantidad física contenida en la caja entregada.
    public decimal CantidadEntregada
    {
        get;
        set;
    }

    // Cantidad sobrante que quedó disponible en línea.
    public decimal CantidadExcedenteLinea
    {
        get;
        set;
    }

    // Cantidad tomada desde inventario de línea.
    public decimal CantidadAplicadaLinea
    {
        get;
        set;
    }

    public DateTime FechaSurtido
    {
        get;
        set;
    }
}

public sealed class Programacion5MfDto
{
    public DateTime FechaSurtido
    {
        get;
        set;
    }

    public string Proyecto
    {
        get;
        set;
    } = string.Empty;

    public string SetNombre
    {
        get;
        set;
    } = string.Empty;

    public int IdArnes
    {
        get;
        set;
    }

    public int IdBom
    {
        get;
        set;
    }

    public string NumeroArnes
    {
        get;
        set;
    } = string.Empty;

    public string NivelDiseno
    {
        get;
        set;
    } = string.Empty;

    public DateTime FechaInicioVigencia
    {
        get;
        set;
    }

    public DateTime? FechaFinVigencia
    {
        get;
        set;
    }

    public decimal PlanSemanal
    {
        get;
        set;
    }

    public decimal PlanDiario
    {
        get;
        set;
    }

    public int DiasLaborables
    {
        get;
        set;
    }

    public bool Valida
    {
        get;
        set;
    }

    public string Mensaje
    {
        get;
        set;
    } = string.Empty;
}

public sealed class PlanDiarioProgramadoDto
{
    public Programacion5MfDto Programacion
    {
        get;
        set;
    } = new();

    public List<MaterialPlanDiarioDto> Materiales
    {
        get;
        set;
    } = [];
}

public sealed class ArnesPlanDiarioDto
{
    public long IdPlanSemanal { get; set; }
    public int IdArnes { get; set; }

    public string NumeroArnes { get; set; }
        = string.Empty;

    public string NivelDiseno { get; set; }
        = string.Empty;

    public decimal Sets { get; set; }

    public DateTime? FechaCorrida { get; set; }

    public bool MostrarMrp { get; set; }

}

public sealed class ActualizarFechaCorridaDto
{
    public int IdArnes { get; set; }

    public DateTime? FechaCorrida { get; set; }
}

public sealed class CierrePlanDiarioDto
{
    public int IdArnes { get; set; }

    public DateTime FechaSurtido { get; set; }

    public string Proyecto { get; set; } = string.Empty;

    public string Familia { get; set; } = string.Empty;

    public int IdUsuario { get; set; }

    public string Tipo { get; set; } = "COMPLETO";
}

public sealed class ResultadoCierrePlanDiarioDto
{
    public bool Exitoso { get; set; }

    public string Mensaje { get; set; } = string.Empty;

    public long IdCompletado { get; set; }

    public int MaterialesTotales { get; set; }

    public int MaterialesCompletados { get; set; }

    public decimal PorcentajeCompletado { get; set; }

    public string Tipo { get; set; } = "COMPLETO";

    public int MaterialesFaltantes { get; set; }
}

public sealed class FaltanteEntregaDto
{
    public string NumeroParte { get; set; } = string.Empty;

    public string Descripcion { get; set; } = string.Empty;

    public decimal PlanDiario { get; set; }

    public decimal Entregado { get; set; }

    public decimal Pendiente { get; set; }

    public decimal SobranteEnLinea { get; set; }

    public decimal CantidadDisponible { get; set; }

    public bool Agotado { get; set; }
}

public sealed class RegistroEntregaDto
{
    public long IdCompletado { get; set; }

    public int IdArnes { get; set; }

    public string NumeroArnes { get; set; } = string.Empty;

    public DateTime FechaSurtido { get; set; }

    public string Proyecto { get; set; } = string.Empty;

    public string Familia { get; set; } = string.Empty;

    public int MaterialesTotales { get; set; }

    public int MaterialesCompletados { get; set; }

    public decimal PorcentajeCompletado { get; set; }

    public string Tipo { get; set; } = "COMPLETO";

    public DateTime FechaCompletado { get; set; }

    public int IdUsuario { get; set; }

    public string NombreUsuario { get; set; } = string.Empty;

    public List<FaltanteEntregaDto> Faltantes { get; set; } = [];
}

public sealed class DeshacerEscaneoDto
    {
        public long IdBomDetalle { get; set; }

        public DateTime FechaSurtido { get; set; }

        public int IdUsuario { get; set; }

        public string? SerialKit { get; set; }
    }

public sealed class ResultadoDeshacerEscaneoDto
{
    public bool Exitoso { get; set; }

    public string Mensaje { get; set; } = string.Empty;

    public long? IdBomDetalle { get; set; }

    public string? SerialKitRevertido { get; set; }

    public decimal? CantidadRevertida { get; set; }

    public decimal? NuevoPendiente { get; set; }
    public decimal? NuevoSaldoLinea { get; set; }

}

public sealed class KitAnteriorDto
{
    public string? SerialKit { get; set; }

    public DateTime? FechaSurtido { get; set; }

    public decimal CantidadExcedente { get; set; }
}
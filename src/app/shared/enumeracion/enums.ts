export enum TipoPerfil{
    TODOS = 0,
    SA = 1,
    CONTADOR = 2,
    VENTAS = 3,
    SUPERVISOR = 4,
    OPERADOR = 5,
    ADMINISTRADOR = 6,
    SISTEMAS = 7,
    GERENCIA = 8,
    ESPECIALISTA = 9,
    CONTABILIDAD = 10,
    MARKETING = 11,
    MARKETING2 = 12,
    ATENCIONCLIENTE = 13,
  }
export enum AccionCita{
    VER = 1,
    EDITAR = 2,
    ATENDER = 3,
    NUEVA = 4,
    SIGUIENTE = 5,
    CONFIRMAR = 6,
    EMISION = 7
  }
export enum TipoMensajeSignalR{
    Actividad = 1,
    RespuestaActividad = 2,
    PreferenteAsignado = 3,
    RetornoPreferente = 4,
    // ConnectionId = 5,
    ConexionNueva = 6,
    ConexionRechazada = 7,
    ConexionListaUsuario = 8,
    DesconexionUsuario = 9,
    NuevoMensaje = 10,
    CitaReservada = 11,
    ReservaEliminada = 12,
    AvisoGeneral = 13,
    MenuActualizado = 14,
    CerrarSesion = 15,
    ActualizarSistema = 16
  }
export enum CitaEstado{
    REGISTRADA = 5,
    CONFIRMADA = 6,
    ATENDIDA = 7,
    CANCELADA = 8,
    ANULADA = 9,
    REPROGRAMADA = 10,
    PENDIENTE = 30
}

export enum VariableMedicion{
  SATISFACCION = 1,
  EFECTIVIDAD = 2
}

export enum ComunicacionCliente{
    TELEFONO = 1,
    WHATSAPP = 2,
    EMAIL = 3
  }
export enum DiaSemana{
    Lunes = 1,
    Martes= 2,
    Miercoles= 3,
    Jueves= 4,
    Viernes= 5,
    Sabado= 6,
    Domingo= 7,
  }
export enum Meses{
    Enero = 1 ,
    Febrero = 2 ,
    Marzo = 3 ,
    Abril = 4 ,
    Mayo = 5 ,
    Junio = 6 ,
    Julio = 7 ,
    Agosto = 8 ,
    Setiembre = 9 ,
    Octubre = 10 ,
    Noviembre = 11 ,
    Diciembre = 12
}

export enum DocumentoTipos{
    CONT_DEP_ESP = 1,
    CONT_MAN_ESP = 2,
    CONT_RET_ESP = 3,
    CONT_MAN_DOC = 4,
    CONT_RET_DOC = 5,
    CONS_INF_ESP = 12,
    CONS_INF_DOC = 13,
    ALTA_MED_ESP = 14,
    ALTA_MED_DOC = 15
}

export enum TiposDocumento{
  CONT_SERV_DEPI	= 1,	 //Contrato servicio de depilación
  CONS_MANT_ESPE = 9, //	Constancia mantenimiento especialista
  CONS_MANT_DOCT = 17, //	Constancia mantenimiento doctora
  CONS_RETO_ESPE = 11, //	Constancia retoque especialista
  CONS_RETO_DOCT = 19, //	Constancia retoque doctora
  CONT_SIN_GARAN_DOCT = 16, //	Constancia retoque doctora
  CONS_INFO_MENO_EDAD_DOCT = 15, //	Consentimiento informado empresa patologia doctora
  CONS_INFO_EMPR_DOCT = 14, //	Consentimiento informado empresa patologia doctora
  CONS_ALTA_MEDI_ESPE = 5, //	Constancia alta medica especialista
  CONS_ALTA_MEDI_DOCT = 13, //	Constancia alta media doctores
  CONT_REIN_TRAT_DOCT =	18, //	Contrato de reinicio de tratamiento doctora
  CONS_INFO_HIPER = 2, //	Consentimiento informado hiperpigmentación
  CONS_INFO_OVAR_POLI = 3, //	Consentimiento informado ovarios poliquistico
  TRAN_EXTR =	4, //	Transacción extrajudicial
  CONS_INFO_GENE_ESPE = 6, //	Consentimiento informado general especialista
  CONS_INFO_MENO_EDAD_ESPE = 7, //	Consentimiento informado menor de edad especialista
  CONT_SIN_GARAN_ESPE =	8, //	Contrato de servicio de depilación sin garantía de sesiones adicionales
  CONT_REIN_TRAT_ESPE =	10, //	Contrato de reinicio de tratamiento especialista
  CONT_RETR_SESI_ESPE =	12, //	Contrato de servicio de depilacion (retroceso de sesiones)( especialista )
  CONT_RETR_SESI_DOCT =	20, //	Contrato de servicio de depilacion (retroceso de sesiones)( doctora )
  CONS_INFO_AUT =	21, //	Consentimiento informado de autorización
  RECO_CLIENTE = 22, //	Informacion sobre el proceso de depilacion
  RESUMEN_CONTRATO = 23, //	Resumen de contrato
  EXEC_RESPONSABILIDAD = 24, // Exepcion de responsabilidad de depilzone
  RECOM_CONTR_REQU = 25, // Recomendaciones, contraindicaciones y requerimientos para llevar a cabo las sesiones de depilación
  CONT_SERV_DEPIV2	= 26,	 //Contrato servicio de depilación
  //CONS_INFO_AUTV2 = 27,
  CONT_SERV_ACLARA	= 30,
  //CONT_SERV_DEPIV2	= 31,
  CONT_INFO_GENE_ACLARA	= 34,
  CONS_INFO_MENO_EDAD_ACLARA	= 35,
}

export enum Sedes{
  SAN_BORJA = 1,
  MEGA_PLAZA = 2,
  PUEBLO_LIBRE = 3
}


export enum DocumentoPlantillas{
  ResumenDocumento = 23,
  HistoriaClinicaDepilacion = 12,
  FichaCliente = 13,
  ConsentimientoInformadoAutorizacion = 21,
  RecomendacionesCliente = 25,
  InformacionProcesoDepilacion = 22
}

export const TipoCicatrizacion: any[] = [
  {index:1, value: 'Buena'},
  {index:2, value: 'Regular'},
  {index:3, value: 'Mala'},
  {index:4, value: 'Queloide'}
]

export const BebeAlcohol: any[] = [
  {index:1, value: 'Socialmente'},
  {index:2, value: 'Comidas'},
  {index:3, value: 'Diariamente'}
]

export const MedioComunicacionCliente: any[] = [
  {index:1, value: 'Teléfono'},
  {index:2, value: 'Whatsapp'},
  {index:3, value: 'Email'}
]

export const MedioContacto: any[] = [
  {index:1, value: 'Facebook'},
  {index:2, value: 'Instagram'},
  {index:3, value: 'Página web'},
  {index:4, value: 'Tiktok'},
  {index:5, value: 'Otros'},
]

export const Ultimos12MesesSeHizo: any[] = [
  {index:1, value: 'Examen médico'},
  {index:2, value: 'Análisis de sangre'},
  {index:3, value: 'Radiografías'}
]

export const ReaccionAlergicaCutanea: any[] = [
  {index:1, value: 'Yodo'},
  {index:2, value: 'Alcohol'},
  {index:3, value: 'Esparadrapo'},
  {index:4, value: 'Bisutería'}
]

export const ColorEstadoCita: any[] = [
  {index:5, value: '#04a9f5'},
  {index:6, value: '#1de9b6'},
  {index:7, value: '#28a745'},
  {index:8, value: '#343a40'},
  {index:9, value: '#dc3545'},
  {index:10, value: '#ffc107'},
  {index:30, value: '#b734f8'}
]

export const SedesList : any[] = [
  {index: 1, value : 'San Borja'},
  {index: 2, value : 'Mega Plaza'},
  {index: 3, value : 'Pueblo Libre'}
]

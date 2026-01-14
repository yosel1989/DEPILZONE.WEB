import {PromocionZona} from "../promocion";

export class Cita{
  idCita: number;
  idCliente: number;
  idUsuario: number;
  idTipoCliente: number;
  idSede: number;
  idMaquina: number;
  idEstado: number;
  idUsuarioAtendidoPor: number;
  fechaCita: Date;
  idTipoCita: number;
  horaInicio: string;
  horaTermino: string;
  total: number;
  pagado: number;
  usuarioRegistra: string;
  usuarioEdita: string;

  idTipoComprobante: number;
  idTipoPago: number;
  numeroComprobante: number;
  siguienteCita: number;
  citaAnterior: number;
  idEstadoPendiente: number;
  idMedioContacto: number;
  otroMedioContacto: number;
  idDescuento: number;
  descuentoAplicaA: number;
  cuponDescuento: string;
  idServicio: number;

  detalles: CitaDetalle[] = [];
  mensajeAvisos : CitaMensajeAviso[] = [];
  mensajeDetalles : CitaMensajeDetalle[] = [];
  mensajeNotas : CitaMensajeNota[] = [];

  // secondary
  minutos: number;
  hora: number;

  constructor() {
    this.detalles = [];
    this.hora = 0;
  }
}

export class CronogramaSemana{
  inicio: Date;
  fin: Date;
}

export class CitaDetalle{
  id: number;
  idCita: number;
  idTecnologia: number;
  idZona: number;
  idPromocion: number;
  sesion: number;
  precio: number;
  minutos: number;
  idUsuarioAgendado: number;

  // secondary
  tecnologia: string | null;
  servicio: string | null;
  zona: string;
  promocion: string | null;
  usuarioAgendado: string | null;
  promocionZona: PromocionZona[] = [];
  loadingPromocionZona: boolean;

  constructor() {
    this.id = 0;
    this.sesion = 1;
    this.idCita = 0;
    this.idTecnologia = 0;
    this.precio = 0.0;
    this.minutos = 10;
    this.idPromocion = 0;
    this.idUsuarioAgendado = 0;
    this.servicio = null;
    this.promocion = null;
    this.usuarioAgendado = null;
    this.loadingPromocionZona = false;
  }
}



export class CitaMensajeAviso{
  id: number;
  texto: string;
  fechaRegistro: Date;
  idUsuarioRegistro: number;
  idCita: number;

  // secondary
  usuarioRegistro: string;
  borrar: boolean = false;
  constructor() {
  }
}
export class CitaMensajeDetalle{
  id: number;
  texto: string;
  fechaRegistro: Date;
  idUsuarioRegistro: number;
  idCita: number;

  // secondary
  usuarioRegistro: string;
  borrar: boolean = false;
  constructor() {
  }
}
export class CitaMensajeNota{
  id: number;
  texto: string;
  fechaRegistro: Date;
  idUsuarioRegistro: number;
  idCita: number;
  idCliente: number;

  // secondary
  usuarioRegistro: string;
  borrar: boolean = false;
  constructor() {
  }
}

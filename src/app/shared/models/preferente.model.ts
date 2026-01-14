export class Preferente {
     public id: number;
     public nombres: string;
     public apellidos: string;
     public email: string;
     public idMedioContacto: number;
     public otroMedioContacto: string;
     public promocion: string;
     public idUbicacion: string;
     public direccion: string;
     public idTeleoperador: number;
     public idComentario: number;
     public fechaAsignacion: Date;
     public usuarioRegistra: string;
     public fechaRegistra: Date;
     public usuarioEdita: string;
     public fechaEdita: Date;
     public observacion: string;
     public telefono: string;
}

export class PreferenteAsignarLista{
  public idPreferente: number;
  public idUsuarioOperador: number;
  public idUsuarioRegistra: number;
  constructor() {
  }
}

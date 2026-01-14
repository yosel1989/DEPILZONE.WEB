export class zonas {

    constructor(
      public idZona: number,
      public descripcion: string,
      public duracion: number,
      public sexo: string,
      public igv: number,
      public activo: number
          ) {  }
}

export class SubZona{
    constructor(
      public id: number,
      public zona: string,
    ) {
    }
}


export class Zona {
  public id: number;
  public nombre: string;
  public descripcion: string;
  public descripcionLarga: string;
  public cantidad: number;
  public duracion: number;
  public minutos: number;
  public sexo: string;
  public igv: number;
  public activo: number;
  public idTipo: number;
  public fechaRegistro: Date;
  public idGenero: number;
  public idEstado: number;
  public idServicio: number;
  public imagen: string;
  public precioBase: number;
  public precioDescuento: number;
  public sesion: number = 1;


  // secondary
  public genero: string;
  public servicio: string;
  public servicioColor: string;

  constructor() {
  }
}

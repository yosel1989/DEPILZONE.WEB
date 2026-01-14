export class Usuario {

  constructor(
    public idUsuario: number,
    public nombre: string,
    public login: string,
    public clave: string,
    public idperfil: number,
    public estado: number,
    public usuarioRegistro: string,
    public idSede: number,
    public foto: string
  ) {  }
    public genero: number;
    public menu: any;
    public perfil: string;
    public sede: string;
}

export class ShortUser{
  public id: number;
  public nombre: string;
  constructor() {
  }
}


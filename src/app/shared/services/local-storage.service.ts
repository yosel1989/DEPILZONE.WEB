import {Injectable} from '@angular/core';
import {User} from "../interfaces/usuario";

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  user: User | null;

  constructor() { }

  getUser(): User | null{
    const userlocal = JSON.parse( localStorage.getItem('usersKey') );
    this.user =  {
      id: userlocal['idUsuario'],
      name: userlocal['idUsuario'],
      username: userlocal['idUsuario'],
      rol: {
        id: userlocal['idPerfil'],
        name: userlocal['perfil']
      },
      photo: userlocal['foto'],
      menu: userlocal['menu'],
      sede: {
        id: userlocal['idSede'],
        name: userlocal['sede']
      }
    }
    return this.user;
  }

  getRolUser(): number | null {
    this.getUser();
    if(this.user){
      return this.user.rol.id;
    }
    return null;
  }

  validateRol(): boolean | null {
    this.getUser();
    if(this.user){
      if(this.user.rol.id == 1  || this.user.rol.id == 4 || this.user.rol.id == 6 || this.user.rol.id == 7){
        return true;
      }else{
        return false;
      }
    }
    return false;
  }

}

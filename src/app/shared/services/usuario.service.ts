import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import { environment } from '../../../environments/environment';
import {Usuario} from 'src/app/shared/models/usuario';
import {catchError, map} from "rxjs/operators";
import {User} from "../../corporal360/shared/model/usuario";

@Injectable({ providedIn: 'root' })
export class UsuarioService {

    private headers: HttpHeaders;
    constructor(
        private http: HttpClient
    ) {
      this.headers = new HttpHeaders({
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Expires': 'Sat, 01 Jan 2000 00:00:00 GMT'
      });
    }

    obtenerListadoGrilla(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/usuario/listadoGrilla`, {headers: this.headers});
    }
    obtenerUsuarios(idEstado): Observable<any[]> {
        return this.http.get<any>(`${environment.apiUrl}/api/usuario/estado/${idEstado}`, {headers: this.headers});
    }
    obtenerUsuarioResponsableCaja(): Observable<object[]> {
        return this.http.get<object[]>(`${environment.apiUrl}/api/usuario/responsableCaja`, {headers: this.headers});
    }

    obtenerByLikeNombre(nombre): Observable<object[]> {
        return this.http.get<object[]>(`${environment.apiUrl}/api/usuario/search/${nombre}`, {headers: this.headers});
    }

    usuarioObtenerById(id: number): any {
        return this.http.get<any>(`${environment.apiUrl}/api/usuario/${id}`, {headers: this.headers});
    }

    guardar(usuario): any {
        return this.http.post(`${environment.apiUrl}/api/usuario`, usuario, {headers: this.headers});
    }

    actualizar(usuario): any {
        return this.http.put(`${environment.apiUrl}/api/usuario`, usuario, {headers: this.headers});
    }

    obtenerByIdPerfil(idPerfil: string, idSede?: number): any {
        return this.http.get<any>(`${environment.apiUrl}/api/usuario/perfil/${idPerfil},${idSede}`, {headers: this.headers});
    }

    obtenerParaPreferentes(): any {
      return this.http.get<any>(`${environment.apiUrl}/api/usuario/perfil/preferentes`, {headers: this.headers});
    }

    cambiarClave(model): any {
        return this.http.put(`${environment.apiUrl}/api/usuario/cambiarClave`, model, {headers: this.headers});
    }

    get UsuarioActual(): Usuario{
        const userKey = JSON.parse( localStorage.getItem('usersKey'));
        let usuario: any;
        if(userKey != null) {
            usuario = new Usuario(
                            userKey.idUsuario,
                            userKey.nombre,
                            userKey.usuario,
                            '',
                            userKey.idPerfil,
                            1,
                            '',
                            userKey.idSede,
                            userKey.foto
                            );
            usuario.genero = userKey.genero;
            usuario.menu = userKey.menu;
            usuario.perfil = userKey.perfil;
            usuario.sede = userKey.sede;
        }
        return usuario;
    }


  collectionByEstado(idEstado: number): Observable<User[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/usuario/collection/${idEstado}`, {headers: this.headers}).pipe(
      map((res) => {
        const collection: User[] = [];

        if(res.status === 200){
          res.data.forEach(x => {
            const model = new User();
            model.id = x.id;
            model.nombre = x.nombre;
            collection.push(model);
          });
        }

        return collection;
      }), catchError((err)=> {
        return throwError(err);
      })
    );
  }
}

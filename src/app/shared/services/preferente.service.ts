import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CONFIG } from '../configuracion/config';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Preferente } from 'src/app/componentes/preferente/preferente.models';

@Injectable({
  providedIn: 'root'
})
export class PreferenteService {
  url: string;
  versionapi: string;
  private headers: HttpHeaders;

  constructor(
    private http: HttpClient
  ) {
    this.url = CONFIG.url;
    this.versionapi = CONFIG.versionApi;
    this.headers = new HttpHeaders({
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
      'Expires': 'Sat, 01 Jan 2000 00:00:00 GMT'
    });
  }

  preferenteObtenerTodos(): Observable<object[]> {
    return this.http.get<object[]>(`${environment.apiUrl}/api/preferente`, {headers: this.headers});
  }
  preferenteObtenerPorFiltros(filtros: any): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/api/preferente/${filtros.desde}/${filtros.hasta}/${filtros.estado}/${filtros.teleoperador}/${filtros.medioContacto}/${filtros.usuarioId}`, {headers: this.headers});
  }
  preferenteGrabar(preferente: Preferente): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/preferente`, preferente, {headers: this.headers});
  }
  preferenteObtenerPorId(id: number, idUsuarioSistema: number): Observable<Preferente> {
    return this.http.get<Preferente>(`${environment.apiUrl}/api/preferente/${id}/${idUsuarioSistema}`, {headers: this.headers});
  }
  preferenteModificar(preferente: Preferente): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}/api/preferente`, preferente, {headers: this.headers});
  }
  preferenteAsignar(preferente: Preferente): Observable<object[]> {
    return this.http.put<object[]>(`${environment.apiUrl}/api/preferente/asignar`, preferente, {headers: this.headers});
  }
  preferenteAtendido(preferente: Preferente): Observable<any> {
    return this.http.put<object[]>(`${environment.apiUrl}/api/preferente/atendido`, preferente, {headers: this.headers});
  }
  actualizaEstadoVisto(preferenteIds): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}/api/preferente/actualizaEstadoVisto`, preferenteIds, {headers: this.headers});
  }
  importarPreferentes( preferentes: Preferente ): Observable<any>{
    return this.http.post<any>(`${environment.apiUrl}/api/preferente/importarExcel`, preferentes, {headers: this.headers});
  }
  asignarLista( preferentes: Preferente ): Observable<any>{
    return this.http.post<any>(`${environment.apiUrl}/api/preferente/asignarLista`, preferentes, {headers: this.headers});
  }

}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import { environment } from '../../../environments/environment';
import {catchError, map} from "rxjs/operators";
import {Documento, DocumentoCLiente, DocumentoTipo} from '../models/documento';
import {TiposDocumento} from "../enumeracion/enums";
@Injectable({ providedIn: 'root' })
export class DocumentoService {

    headers: HttpHeaders;

    constructor(
        private http: HttpClient
    ) {
      this.headers = new HttpHeaders({
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Expires': 'Sat, 01 Jan 2000 00:00:00 GMT'
      });
    }

    obtenerDocumentoTipo(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/documento/tipoDocumento`);
    }

    obtenerDocumentoTipoByPerfil(idPerfil: number): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/documento/tipoDocumento/perfil/${idPerfil}`);
    }



    obtenerDocumentoPlantilla(idDocumentoTipo: number): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/documento/plantilla/${idDocumentoTipo}`);
    }

    grabarDocumento(clienteDocumento: any): Observable<any> {
        return this.http.post<any>(`${environment.apiUrl}/api/documento`, clienteDocumento);
    }

    obtenerListado(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/documento`);
    }



    //////////////////////////////////////////////////
    ////////////////////////////////////////////////////

}

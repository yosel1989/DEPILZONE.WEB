import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import {catchError, map, tap} from "rxjs/operators";
import {CONFIG} from "../configuracion/config";
import {environment} from "../../../environments/environment";
import {Venta} from "../models/venta";
@Injectable({
  providedIn: 'root'
})
export class VentaService {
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


  ObtenerRangoFechaVenta(fechaInicio: string, fechaFin: string, idVenta: number, idGenero: number, numeroSesion: number): Observable<Venta[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/venta/reporte/${fechaInicio}/${fechaFin}/${idVenta}/${idGenero}/${numeroSesion}`, {headers: this.headers}).pipe(
      map((res) => {
        const collection: Venta[] = [];

        if(res.status === 200){
          res.data.forEach( x => {

            const venta = new Venta();
            venta.idSede = x.idSede;
            venta.sede = x.sede;
            venta.totalVenta = x.totalVenta;
            venta.fecha = new Date(x.fecha);

            collection.push(venta);
          });
        }

        return collection;
      }),
      catchError(err => {
        return throwError(err.message, err.code);
      })
    );
  }

}

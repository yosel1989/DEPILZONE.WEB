import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import { environment } from '../../../environments/environment';
import {map, catchError} from "rxjs/operators";
import {Cita, CitaClass, CitaExportar, CitaPromocion, CitaReporte} from "../models/cita";

@Injectable({ providedIn: 'root' })

export class CitaService {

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
    obtenerDatosPreliminares(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/cita/datosPreliminares`);
    }
    obtenerCitasListado(fechaCita, horaDesde: string, horaHasta: string, idSede: number, idEstado: number, pacienteCelular: string, tipocita: number, idServicio: number): Observable<object[]> {
        return this.http.get<object[]>(`${environment.apiUrl}/api/cita/${fechaCita},${horaDesde},${horaHasta},${idSede},${idEstado},${pacienteCelular},${tipocita},${idServicio}`,{headers: this.headers});
    }
    obtenerCitasListadoExportar(fechaCita, horaDesde: string, horaHasta: string, idSede: number, idEstado: number, pacienteCelular: string, tipocita: number): Observable<CitaExportar[]> {
      return this.http.get<any>(`${environment.apiUrl}/api/cita/exportar/${fechaCita},${horaDesde},${horaHasta},${idSede},${idEstado},${pacienteCelular},${tipocita}`,{headers: this.headers}).pipe(
        map((res) => {
          const collection: CitaExportar[] = [];
          if(res.status === 200){

            res.data.forEach( c => {
              const cita = new CitaExportar();
              cita.idCita = c.idCita;
              cita.sede = c.sede;
              cita.cliente = c.cliente;
              cita.fechaCita = c.fechaCita;
              cita.zonas = c.zonas;
              cita.promociones = c.promociones;
              cita.horaInicio = c.horaInicio;
              cita.estado = c.estado;
              cita.pagado = c.pagado;
              cita.total = c.total;
              collection.push(cita);
            });

          }
          return collection;
        }),catchError((err) => {
          return throwError(err);
        })
      );
    }
    obtenerDashboard(fecha, idSede: number, idPerfil: number): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/cita/obtenerDashboard/${fecha},${idSede},${idPerfil}`, {headers: this.headers});
    }
    obtenerById(idCita: number, esReprogramacion: boolean): any {
        return this.http.get<any>(`${environment.apiUrl}/api/cita/byId/${idCita}/${esReprogramacion}`, {headers: this.headers});
    }
    grabar(cita): any {
        return this.http.post(`${environment.apiUrl}/api/cita`, cita, {headers: this.headers});
    }
    actualizar(cita): any {
        return this.http.put(`${environment.apiUrl}/api/cita`, cita, {headers: this.headers});
    }



    actualizarCondicionPendiente(cita): Observable<any> {
        return this.http.put<any>(`${environment.apiUrl}/api/cita/actualizarCitaPendiente`, cita, {headers: this.headers});
    }
    actualizarCondicionAnular(cita): Observable<any> {
        return this.http.put<any>(`${environment.apiUrl}/api/cita/actualizarCitaAnular`, cita, {headers: this.headers});
    }
    actualizarCondicionCancelar(cita): Observable<any> {
        return this.http.put<any>(`${environment.apiUrl}/api/cita/actualizarCitaCancelar`, cita, {headers: this.headers});
    }
    actualizarCondicionConfirmar(cita): Observable<any> {
        return this.http.put<any>(`${environment.apiUrl}/api/cita/actualizarCitaConfirmar`, cita, {headers: this.headers});
    }



    obtenerParaPerfil(idCliente): Observable<any>{
        return this.http.get<any>(`${environment.apiUrl}/api/cita/resumenParaPerfil/${idCliente}`, {headers: this.headers}).pipe(
          map(res => {

            const OCitas: CitaClass[] = [];

            res.forEach( r => {
              const OCita = new CitaClass();
              OCita.id = r.idCita;
              OCita.numeroCita = r.numeroCita;
              OCita.colorEstado = r.colorEstado;
              OCita.fechaCita = new Date(r.fechaCita);
              OCita.fechaRegistra = new Date(r.fechaRegistra);
              OCita.hora = r.horaCita;
              OCita.cliente = {
                id: r.idCliente,
                foto: r.foto,
                codigo: r.codigoPaciente
              };
              OCita.tipoCita = {
                id: r.idTipoCita,
                nombre: r.tipoCita,
                nombreCorto: r.tipoCitaCorto
              };
              OCita.resumen = r.resumen;
              OCita.sede = {
                id: r.idSede,
                nombre: r.sede
              };
              OCita.pagado = r.pagado;
              OCita.duracion = r.duracion;
              OCita.numeroSesion = r.numeroSesion;
              OCita.estado = {
                id: r.idEstado,
                nombre: r.estado
              }
              OCita.servicio = r.servicio;
              OCita.servicioColor = r.servicioColor;

              OCitas.push(OCita);
            });

            return OCitas;
          }), catchError( err => {
            return throwError(err);
          })
        );
    }

    obtenerParaPerfilByServicio(idCliente: number, idServicio: number): Observable<any>{
      return this.http.get<any>(`${environment.apiUrl}/api/cita/resumenParaPerfil/${idCliente}/servicio/${idServicio}`, {headers: this.headers}).pipe(
        map(res => {

          const OCitas: CitaClass[] = [];

          res.forEach( r => {
            const OCita = new CitaClass();
            OCita.id = r.idCita;
            OCita.numeroCita = r.numeroCita;
            OCita.colorEstado = r.colorEstado;
            OCita.fechaCita = new Date(r.fechaCita);
            OCita.fechaRegistra = new Date(r.fechaRegistra);
            OCita.hora = r.horaCita;
            OCita.cliente = {
              id: r.idCliente,
              foto: r.foto,
              codigo: r.codigoPaciente
            };
            OCita.tipoCita = {
              id: r.idTipoCita,
              nombre: r.tipoCita,
              nombreCorto: r.tipoCitaCorto
            };
            OCita.resumen = r.resumen;
            OCita.sede = {
              id: r.idSede,
              nombre: r.sede
            };
            OCita.pagado = r.pagado;
            OCita.duracion = r.duracion;
            OCita.numeroSesion = r.numeroSesion;
            OCita.estado = {
              id: r.idEstado,
              nombre: r.estado
            }
            OCita.servicio = r.servicio;
            OCita.servicioColor = r.servicioColor;

            OCitas.push(OCita);
          });

          return OCitas;
        }), catchError( err => {
          return throwError(err);
        })
      );
    }

    obtenerDetalleCitaZona(idCita: number): any {
        return this.http.get(`${environment.apiUrl}/api/cita/detalleCitaPrecio/${idCita}`, {headers: this.headers});
    }
    actualizarEstadoAtendido(cita): any {
        return this.http.put(`${environment.apiUrl}/api/cita/estadoAtendido`, cita, {headers: this.headers});
    }
    obtenerComisionesResumen(fechaInicio, fechaTermino, idUsuarioOperador: number): any {
        return this.http.get(`${environment.apiUrl}/api/cita/resumenComisiones/${fechaInicio}/${fechaTermino}/${idUsuarioOperador}`, {headers: this.headers});
    }
    obtenerComisionesDetalle(fechaInicio, fechaTermino, idUsuarioOperador: number): any {
        return this.http.get(`${environment.apiUrl}/api/cita/detalleComisiones/${fechaInicio}/${fechaTermino}/${idUsuarioOperador}`, {headers: this.headers});
    }
    obtenerNotasEnCitaNueva(idCliente: number): any {
        return this.http.get(`${environment.apiUrl}/api/cita/obtenerNotasCitaNueva/${idCliente}`, {headers: this.headers});
    }


    obtenerHorariosNoDisponible(fecha, idMaquina, idSede, idUsuario, idAccion, idCita): any {
        return this.http.get<object[]>(`${environment.apiUrl}/api/citaDetalle/horarioNoDisponible/${fecha},${idMaquina},${idSede},${idUsuario},${idAccion}, ${idCita}`, {headers: this.headers});
    }

    ObtenerAgendadasRangoFechaVenta(fechaInicio: string, fechaFin: string, idSede: number, idGenero: number): Observable<Cita[]> {
      return this.http.get<any>(`${environment.apiUrl}/api/cita/agendadas/${fechaInicio}/${fechaFin}/${idSede}/${idGenero}`, {headers: this.headers}).pipe(
        map((res) => {
          const collection: Cita[] = [];

          if(res.status === 200){
            res.data.forEach( x => {
              const cita = new Cita();
              cita.idSede = x.idSede;
              cita.sede = x.sede;
              cita.numCitas = x.numCitas;
              cita.fechaCita = new Date(x.fechaCita);

              collection.push(cita);
            });
          }

          return collection;
        }),
        catchError(err => {
          return throwError(err.message, err.code);
        })
      );
    }

  ObtenerAtendidasRangoFechaVenta(fechaInicio: string, fechaFin: string, idSede: number, idGenero: number): Observable<Cita[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/cita/atendidas/${fechaInicio}/${fechaFin}/${idSede}/${idGenero}`, {headers: this.headers}).pipe(
      map((res) => {
        const collection: Cita[] = [];

        if(res.status === 200){
          res.data.forEach( x => {
            const cita = new Cita();
            cita.idSede = x.idSede;
            cita.sede = x.sede;
            cita.numCitas = x.numCitas;
            cita.fechaCita = new Date(x.fechaCita);

            collection.push(cita);
          });
        }

        return collection;
      }),
      catchError(err => {
        return throwError(err.message, err.code);
      })
    );
  }

  ObtenerDeCortesiaRangoFechaVenta(fechaInicio: string, fechaFin: string, idSede: number, idGenero): Observable<Cita[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/cita/cortesia/${fechaInicio}/${fechaFin}/${idSede}/${idGenero}`, {headers: this.headers}).pipe(
      map((res) => {
        const collection: Cita[] = [];

        if(res.status === 200){
          res.data.forEach( x => {
            const cita = new Cita();
            cita.idSede = x.idSede;
            cita.sede = x.sede;
            cita.numCitas = x.numCitas;
            cita.fechaCita = new Date(x.fechaCita);

            collection.push(cita);
          });
        }

        return collection;
      }),
      catchError(err => {
        return throwError(err.message, err.code);
      })
    );
  }


  ObtenerPorPromocionRangoFechaVenta(fechaInicio: string, fechaFin: string, idSede: number): Observable<CitaPromocion[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/cita/promocion/${fechaInicio}/${fechaFin}/${idSede}`, {headers: this.headers}).pipe(
      map((res) => {
        const collection: CitaPromocion[] = [];

        if(res.status === 200){
          res.data.forEach( x => {
            const cita = new CitaPromocion();
             cita.idCita = x.idCita;
             cita.idSede = x.idSede;
             cita.sede = x.sede;
             cita.numeroCita = x.numeroCita;
             cita.cliente = x.cliente;
             cita.fechaCita = new Date(x.fechaCita);
             cita.horaCita = x.horaCita;
             cita.zona = x.zona;
             cita.idZona = x.idZona;
             cita.sesion = x.sesion;
             cita.idPromocion = x.idPromocion;
             cita.promocion = x.promocion;
             cita.promoFechaIni = new Date(x.promoFechaIni);
             cita.promoFechaFin = new Date(x.promoFechaFin);
             cita.precioZona = x.precioZona;
             cita.totalCita = x.totalCita;
             cita.estado = x.estado;

            collection.push(cita);
          });
        }

        return collection;
      }),
      catchError(err => {
        return throwError(err.message, err.code);
      })
    );
  }


  citasAtendidasPorCliente(idCliente: number): Observable<Cita[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/cliente/citasAtendidas/${idCliente}`, {headers: this.headers}).pipe(
      map((res) => {
        const collection: Cita[] = [];

        if(res.status === 200){
          res.data.forEach( x => {
            const cita = new Cita();
            cita.id = x.idCita;
            cita.fechaCita = new Date(x.fechaCita);
            cita.estado = x.estado;
            cita.colorEstado = x.estadoColor;

            collection.push(cita);
          });
        }

        return collection;
      }),
      catchError(err => {
        return throwError(err.message, err.code);
      })
    );
  }

  ObtenerReporte(fechaInicio: string, fechaFin: string, idSede: number, idServicio: number, idEstado: number, idTipoCita: number): Observable<CitaReporte[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/cita/reporte/${fechaInicio}/${fechaFin}/${idSede}/${idEstado}/${idServicio}/${idTipoCita}`, {headers: this.headers}).pipe(
      map((res) => {
        const collection: CitaReporte[] = [];

        if(res.status === 200){
          res.data.forEach( x => {
            const cita = new CitaReporte();
            cita.idCita = x.idCita;
            cita.idCliente = x.idCliente;
            cita.cliente = x.cliente;
            cita.fecha = new Date(x.fecha);
            cita.idEstado = x.idEstado;
            cita.estado = x.estado;
            cita.estadoColor = x.estadoColor;
            cita.idServicio = x.idServicio;
            cita.servicio = x.servicio;
            cita.idSede = x.idSede;
            cita.sede = x.sede;
            cita.idTipoCita = x.idTipoCita;
            cita.tipoCita = x.tipoCita;
            cita.zonas = x.zonas;

            collection.push(cita);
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

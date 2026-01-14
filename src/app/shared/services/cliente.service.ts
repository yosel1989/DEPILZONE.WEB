import { Injectable } from '@angular/core';
import { CONFIG } from '../configuracion/config';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import { environment } from '../../../environments/environment';
import {Cliente, ClienteClass } from '../models/cliente';
import {catchError, map} from "rxjs/operators";
import {Usuario} from "../models";

@Injectable({ providedIn: 'root' })
export class ClienteService {
    url: string;
    versionapi: string;
    public user: Observable<ClienteClass>;
    headers: HttpHeaders;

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

    obtenerClientes(): Observable<object[]> {
        return this.http.get<object[]>(`${environment.apiUrl}/api/cliente`,{headers:this.headers});
    }
    obtenerClientes10(): Observable<object[]> {
        return this.http.get<object[]>(`${environment.apiUrl}/api/cliente/listar10Ultimos`,{headers: this.headers});
    }
    obtenerById(id): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/${id}`, {headers: this.headers});
    }
    findById(id): Observable<Cliente> {
      return this.http.get<any>(`${environment.apiUrl}/api/cliente/${id}`, {headers: this.headers}).pipe(
        map((res) => {
          // console.log(res);
          const cliente = new Cliente();
          cliente.id = res.id;
          cliente.nombres = res.nombres;
          cliente.apellidos = res.apellidos;
          cliente.telefono1 = res.celular1;
          cliente.telefono2 = res.celular2;
          cliente.direccion = res.direccion;
          cliente.departamento = res.departamento;
          cliente.distrito = res.distrito;
          cliente.provincia = res.provincia;
          cliente.edad = res.edad;
          cliente.fechaNacimiento = res.fechaNacimiento ? new Date(res.fechaNacimiento) : null;
          cliente.documento = res.documento;
          cliente.idTipoDocumentoIdentidad = res.idDocumentoIdentidadTipo;
          cliente.correo = res.correo;
          cliente.idUbicacion = res.idUbicacion;
          cliente.idGenero = res.idGenero;
          cliente.genero = res.genero;
          cliente.seudonimo = res.seudonimo;
          cliente.idMedioContacto = res.idMedioContacto;
          cliente.paisCelular1 = res.paisCelular1;
          cliente.paisCelular2 = res.paisCelular2;

          return cliente;
        }), catchError((err) => {
          return throwError(err);
        })
      );
    }
    obtenerPerfilById(id): any {
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/perfil/${id}`, {headers: this.headers});
    }
    obtenerTodasZonasAtendidas(id): any {
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/zonasCorporalesAtendidas/${id}`, {headers: this.headers});
    }
    obtenerTodasZonasAtendidasPorServicio(idCliente, idServicio): any {
      return this.http.get<any>(`${environment.apiUrl}/api/cliente/zonasCorporalesAtendidas/${idCliente}/servicio/${idServicio}`, {headers: this.headers});
    }
    obtenerByPreferente(nombres: string, apellidos: string, numeros: string, email: string) {
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/buscar/preferente/${nombres}/${apellidos}/${numeros}/${email}`, {headers: this.headers});
    }
    obtenerPorFiltro(str): Observable<object[]> {
        return this.http.get<object[]>(`${environment.apiUrl}/api/cliente/buscar/${str}`, {headers: this.headers});
    }
    guardar(cliente): any {
        return this.http.post(`${environment.apiUrl}/api/cliente`, cliente, {headers: this.headers});
    }
    actualizar(cliente): any {
        return this.http.put(`${environment.apiUrl}/api/cliente`, cliente, {headers: this.headers});
    }
    actualizarFirma(cliente): any {
        return this.http.put(`${environment.apiUrl}/api/cliente/modificarFirma`, cliente, {headers: this.headers});
    }
    obtenerFirmaById(id: number): any{
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/firma/${id}`, {headers: this.headers});
    }
    obtenerDatosMaestros(): any {
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/datosMaestros`, {headers: this.headers});
    }
    validarNumeroCelular(idCliente, numeroCelular1, numeroCelular2): any {
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/validarCelular/${idCliente},${numeroCelular1},${numeroCelular2}`, {headers: this.headers});
    }
    obtenerByNumeroCelular(codigoPais1, numero1, codigoPais2, numero2): any {
        return this.http.get<any>(`${environment.apiUrl}/api/cliente/byNumeroCelularSinCodigo/${numero1}/${numero2}`, {headers: this.headers});
    }

    buscarPorParametros(parametros: string): Observable<Cliente[]> {
      return this.http.get<any>(`${environment.apiUrl}/api/cliente/buscarParametros/${parametros}`, {headers: this.headers}).pipe(
        map((res) => {
          const collection : Cliente[] = [];

          if(res.status === 200){
            res.data.forEach((x) => {
              const item = new Cliente();
              item.id = x.id;
              item.nombres = x.nombres;
              item.apellidos = x.apellidos;
              item.documento = x.documento;

              collection.push(item);
            });
          }

          return collection;
        }),catchError((err)=>{
          return throwError(err);
        })
      );
    }
}

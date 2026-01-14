import { NgModule } from '@angular/core';
import { PreloadAllModules,Routes, RouterModule } from '@angular/router';
import { AdminComponent } from './theme/layout/admin/admin.component';
import { AuthGuard } from './shared/helpers/auth.guard';
import { LogoutComponent } from './componentes/account/logout/logout.component';
import {LogoutGuard} from "./shared/guards/logout.guard";

const accountModule = () => import('./componentes/account/account.module').then(x => x.AccountModule);

const routes: Routes = [

  { path: 'account', loadChildren: accountModule, canActivate: [LogoutGuard] },
  { path: 'Salir', component: LogoutComponent },
  {
    path: '',  component: AdminComponent,canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'Inicio', pathMatch: 'full', data : { title : 'Clinic 2.0 | Depilzone'}  },
      { path: 'account',                      loadChildren: accountModule },

      { path: 'Inicio',                       loadChildren: () => import('./componentes/principal/principal.module').then(m => m.PrincipalModule), data : { title : 'INICIO'}  },
      { path: 'Usuario',                      loadChildren: () => import('./componentes/usuario/usuario.module').then(m => m.UsuarioModule),  canActivate: [AuthGuard], data : { title : 'USUARIO'} },
      { path: 'CambiarClave',                 loadChildren: () => import('./componentes/usuario/usuario-cambiar-clave/usuario-cambiar-clave.module').then(m => m.UsuarioCambiarClaveModule),  canActivate: [AuthGuard], data : { title : 'CAMBIAR CLAVE'} },
      { path: 'Perfil',                       loadChildren: () => import('./componentes/perfil/perfil-listado/perfil-listado.module').then(m => m.PerfilListadoModule),  canActivate: [AuthGuard], data : { title : 'PERFIL'} },
      { path: 'Menu',                         loadChildren: () => import('./componentes/menu/menu-listado/menu-listado.module').then(m => m.MenuListadoModule), data : { title : 'MENU'}},
      { path: 'MensajeSistema',               loadChildren: () => import('./componentes/sistema/mensaje/mensaje.module').then(m => m.MensajeModule), data : { title : 'MENSAJE DE SISTEMA'}},
      { path: 'Cerrar',                       loadChildren: () => import('./componentes/account/account.module').then(m => m.AccountModule) },

      { path: 'Cliente',                      loadChildren: () => import('./componentes/cliente/cliente.module').then(m => m.ClienteModule), data : { title : 'CLIENTE'} },
      { path: 'ClientePerfil/:id',            loadChildren: () => import('./componentes/cliente/cliente-perfil/cliente-perfil.module').then(m => m.ClientePerfilModule ) },
      { path: 'Cliente/:id',                  loadChildren: () => import('./componentes/cliente/cliente.module').then(m => m.ClienteModule) },
      { path: 'Cliente/:id/AgendarCita',      loadChildren: () => import('./pagina/cliente-generar-cita/cliente-generar-cita.module').then(m => m.ClienteGenerarCitaModule) },
      { path: 'ClienteNumero',                loadChildren: () => import('./componentes/cliente/cliente-listado-numero/cliente-listado-numero.module').then(m => m.ClienteListadoNumeroModule) },

      { path: 'Anuncios',                     loadChildren: () => import('./componentes/anuncio/anuncio.module').then(m => m.AnuncioModule ), data : { title : 'ANUNCIO'}  },
      { path: 'Maquinas',                     loadChildren: () => import('./componentes/maquina/maquina.module').then(m => m.MaquinaModule), data : { title : 'MAQUINAS'} },
      { path: 'MaquinaSede',                  loadChildren: () => import('./componentes/maquina-sede/maquina-sede.module').then(m => m.MaquinaSedeModule) , data : { title : 'MAQUINA SEDE'}},
      { path: 'Zonas',                        loadChildren: () => import('./componentes/zona-corporal/zona-corporal-listado/zona-corporal.module').then(m => m.ZonaCorporalModule) , data : { title : 'ZONA CORPORAL'}},
      { path: 'TipodeCita',                   loadChildren: () => import('./componentes/tipo-cita/tipo-cita.module').then(m => m.TipoCitaModule) , data : { title : 'TIPO DE CITA'}},
      { path: 'Sede',                         loadChildren: () => import('./componentes/sede/sede.module').then(m => m.SedeModule), data : { title : 'SEDE'} },
      { path: 'Promocion',                    loadChildren: () => import('./componentes/promocion/promocion.module').then(m => m.PromocionModule), data : { title : 'PROMOCION'} },
      { path: 'PromocionCategoria',           loadChildren: () => import('./pagina/promocion-categoria/promocion-categoria.module').then(m => m.PromocionCategoriaModule), data : { title : 'PROMOCION CATEGORIA'} },
      { path: 'Preferente',                   loadChildren: () => import('./componentes/preferente/preferente.module').then(m => m.PreferenteModule) , data : { title : 'PREFERENTE'}},
      { path: 'Encuesta',                     loadChildren: () => import('./componentes/encuesta/encuesta.module').then(m => m.EncuestaModule) , data : { title : 'ENCUESTA'}},

      { path: 'TipodeDocumento',              loadChildren: () => import('./componentes/tipo-documento/tipo-documento-listado/tipo-documento-listado.module').then(m => m.TipoDocumentoListadoModule) , data : { title : 'TIPO DE DOCUMENTO'}},
      { path: 'DocumentoListado',             loadChildren: () => import('./componentes/documento/documento/documento-listado/documento-listado.module').then(m => m.DocumentoListadoModule) },
      { path: 'DocumentoPlantilla',           loadChildren: () => import('./componentes/plantilla-documento/plantilla-documento-listado/plantilla-documento-listado.module').then(m => m.PlantillaDocumentoListadoModule) , data : { title : 'PLANTILLA DOCUMENTOS'}},
      { path: 'DocumentoPlantilla/:id/:accion',loadChildren: () => import('./componentes/plantilla-documento/plantilla-documento-registro/plantilla-documento-registro.module').then(m => m.PlantillaDocumentoRegistroModule) , data : { title : 'REGISTRO PLANTILLA'}},

      { path: 'CitaListado',                  loadChildren: () => import('./componentes/cita/cita-listado/cita-listado.module').then(m => m.CitaListadoModule ), data : { title : 'CITAS'} },
      { path: 'CitaComision',                 loadChildren: () => import('./componentes/cita/cita-comision/cita-comision.module').then(m => m.CitaComisionModule ) , data : { title : 'COMISION'}},
      { path: 'HistoriaClinica',              loadChildren: () => import('./componentes/cita/historia-clinica/historia-clinica.module').then(m => m.HistoriaClinicaModule), data : { title : 'HISTORIA'} },
      { path: 'Cita',                         loadChildren: () => import('./componentes/cita/cita-registro/cita-registro.module').then(m => m.CitaRegistroModule ) },
      { path: 'Cita/:id/:accion/:idcliente',  loadChildren: () => import('./componentes/cita/cita-registro/cita-registro.module').then(m => m.CitaRegistroModule ) },
      { path: 'CitaAsignacion',               loadChildren: () => import('./componentes/cita/cita-asignacion/cita-asignacion.module').then(m => m.CitaAsignacionModule ) },
      { path: 'CitaAbandonadaAsignacion',     loadChildren: () => import('./pagina/citas-abandonadas-asignacion/citas-abandonadas-asignacion.module').then(m => m.CitasAbandonadasAsignacionModule ) },
      { path: 'CitaConfirmacion',             loadChildren: () => import('./componentes/cita/cita-confirmacion/cita-confirmacion.module').then(m => m.CitaConfirmacionModule ) },
      { path: 'CitaAbandonadaConfirmacion',   loadChildren: () => import('./pagina/citas-abandonadas-confirmacion/citas-abandonadas-confirmacion.module').then(m => m.CitasAbandonadasConfirmacionModule ) },
      { path: 'Horarios',                     loadChildren: () => import('./componentes/cita/cita-horario/cita-horario.module').then(m => m.CitaHorarioModule ) },

      { path: 'Corporal360/Cita/:id/:accion/:idcliente',            loadChildren: () => import('./pagina/agendar-cita-corporal360/agendar-cita-corporal360.module').then(m => m.AgendarCitaCorporal360Module ) },
      { path: 'Corporal360/Cronograma/:id/:accion/:idcliente',            loadChildren: () => import('./pagina/agendar-cronograma-corporal360/agendar-cronograma-corporal360.module').then(m => m.AgendarCronogramaCorporal360Module ) },
      { path: 'Corporal360/Servicio',                     loadChildren: () => import('./corporal360/pagina/servicio/servicio.module').then(m => m.ServicioModule ) },
      { path: 'Corporal360/Caso',                         loadChildren: () => import('./corporal360/pagina/caso/caso.module').then(m => m.CasoModule ) },
      { path: 'Corporal360/Zona',                         loadChildren: () => import('./corporal360/pagina/zona/zona.module').then(m => m.ZonaModule ) },
      { path: 'Corporal360/TipoCita',                         loadChildren: () => import('./corporal360/pagina/tipo-cita/tipo-cita.module').then(m => m.TipoCitaModule ) },
      { path: 'Corporal360/TipoCliente',                         loadChildren: () => import('./corporal360/pagina/tipo-cliente/tipo-cliente.module').then(m => m.TipoClienteModule ) },
      { path: 'Corporal360/Categoria',                         loadChildren: () => import('./corporal360/pagina/categoria/categoria.module').then(m => m.CategoriaModule ) },
      { path: 'Corporal360/Sala',                         loadChildren: () => import('./corporal360/pagina/sala/sala.module').then(m => m.SalaModule ) },

      { path: 'Servicio',                     loadChildren: () => import('./pagina/servicio/servicio.module').then(m => m.ServicioModule ) },
      { path: 'Tecnologia',                     loadChildren: () => import('./pagina/tecnologia/tecnologia.module').then(m => m.TecnologiaModule ) },

      { path: 'Caja',                         loadChildren: () => import('./componentes/caja/caja.module').then(m => m.CajaModule ) , data : { title : 'CAJA'}},
      { path: 'EgresoCaja',                   loadChildren: () => import('./componentes/caja/caja-egreso/caja-egreso.module').then(m => m.CajaEgresoModule ) },
      { path: 'DocumentoFactura',             loadChildren: () => import('./componentes/tipo-comprobante/tipo-comprobante.module').then(m => m.TipoComprobanteModule ), data : { title : 'TIPO COMPROBANTE'} },
      { path: 'Ticket',                       loadChildren: () => import('./componentes/ticket/ticket.module').then(m => m.TicketModule ), data : { title : 'TICKET'} },
      { path: 'PromocionVista',               loadChildren: () => import('./componentes/modulos/promocion/promocion.module').then(m => m.ModuloPromocionModule ) , data : { title : 'PROMOCION'}},

      { path: 'Incidencia',                   loadChildren: () => import('./componentes/soporte/incidencia/incidencia.module').then(m => m.IncidenciaModule), data : { title: 'INCIDENCIA'}},

      { path: 'EvolucionCitaMensual',         loadChildren: () => import('./componentes/reportes/evolucion-cita-mensual/evolucion-cita-mensual.module').then(m => m.EvolucionCitaMensualModule), data : { title: 'CITAS MENSUAL'}},
      { path: 'ReporteCitaModule',            loadChildren: () => import('./componentes/reportes/Cita/reportecitas.module').then(m => m.ReporteCitaModule ) },
      { path: 'ClienteRecurrente',            loadChildren: () => import('./componentes/reportes/Cliente/clienterecurrente.module').then(m => m.ClienteRecurrenteModule ) },
      { path: 'ReporteZonasMaximo',           loadChildren: () => import('./componentes/reportes/Zona/zonasmasatendidas/reportezonasmaximo.module').then(m => m.ZonaMaximoReportesModule ) },
      { path: 'ReporteZonasMinimo',           loadChildren: () => import('./componentes/reportes/Zona/zonasmenosatendidas/reportezonasminimo.module').then(m => m.ZonaMinimoReportesModule ) },
      { path: 'Especialistas',                loadChildren: () => import('./componentes/reportes/Especialista/especialistas.module').then(m => m.EspecialistasModule ) },
      { path: 'ReporteCitaEstado',            loadChildren: () => import('./componentes/reportes/CitaEstado/reportecitaestado.module').then(m => m.ReporteCitaModule ) },
      { path: 'ReporteCitaEncuesta',          loadChildren: () => import('./componentes/reportes/CitaEncuesta/reportecitaencuesta.module').then(m => m.ReporteCitaEncuestaModule ) },
      { path: 'ReporteClienteEncuesta',       loadChildren: () => import('./componentes/reportes/ClienteEncuesta/cliente-encuesta.module').then(m => m.ClienteEncuestaModule ) },
      { path: 'ReporteVentas',                loadChildren: () => import('./componentes/reportes/Ventas/ventas.module').then(m => m.VentasModule ) },
      { path: 'ReportePromocionesRanking',    loadChildren: () => import('./componentes/reportes/PromocionRankingVentas/promocion-ranking-ventas.module').then(m => m.PromocionRankingVentasModule ) },
      { path: 'ReporteEncuesta',    loadChildren: () => import('./componentes/reportes/encuesta/encuesta.module').then(m => m.EncuestaModule ) },
      { path: 'ReporteEspecialistaAtendidos',    loadChildren: () => import('./componentes/reportes/EspecialistaAtendidos/especialista-atendidos.module').then(m => m.EspecialistaAtendidosModule ) },
      { path: 'ReporteCitasAtendidas',    loadChildren: () => import('./componentes/reportes/CitasAtendidas/citas-atendidas.module').then(m => m.CitasAtendidasModule ) },
      { path: 'Incidencias',    loadChildren: () => import('./pagina/incidencia/incidencia.module').then(m => m.IncidenciaModule ) },
      { path: 'CitaReporte',    loadChildren: () => import('./componentes/reportes/CitaReporte/cita-reporte.module').then(m => m.CitaReporteModule ) },
    ]
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {

}

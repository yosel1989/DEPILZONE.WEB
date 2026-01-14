import {Component, OnDestroy, OnInit} from '@angular/core';
import { AccountService } from 'src/app/shared/services/account.service';
import { User } from 'src/app/shared/models/user';
import { CitaService } from '../../../shared/services/cita.service';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { ParametroSistemaService } from '../../../shared/services/parametro-sistema.service';
declare const AmCharts: any;
import '../../../../assets/charts/amchart/amcharts.js';
import '../../../../assets/charts/amchart/serial.js';
import { NgxSpinnerService } from 'ngx-spinner';
import { Usuario } from 'src/app/shared/models/usuario';
import { UsuarioService } from '../../../shared/services/usuario.service';
import { ClienteImportClass } from 'src/app/shared/models/cliente';
import { ImportExportDataService } from '../../../shared/services/import-export-data.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { threadId } from 'worker_threads';
import {IncidenciaService} from "../../../shared/services/incidencia.service";
import {NivelAtencion} from "../../../shared/models/incidencia";
import {Subscription} from "rxjs";

@Component({
  selector: 'app-home',
  templateUrl: 'principaldefault.component.html',
  styleUrls: ['principaldefault.component.scss']
})
export class PrincipalDefaultComponent implements OnInit, OnDestroy{

    user: User;
    fechaActual = new Date();
    horaActual: string = '00:00:00';

    resumenCantidad = {
      citasAtendidas: 0,
      citasReprogramadas: 0,
      citasCanceladas: 0,
      citasAnuladas: 0,
      citasPendientes: 0,
      citasTotales: 0,
      citasRegistradas: 0,
      porcentajeCitasRealizadas: 0,
      porcentajeCitasPendientes: 0,
      porcentajeCitasCanceladas: 0,
    };
    ultimasAtendidas : [];

    cantidadCitasSemanal:  number = 0;
    rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

    contadorMensajeActualizacion = 0;
    contadorDatos = 0;
    tiempoActualizacionDashboard = 30;

    usuarioActual: Usuario;
    interval: any;

    frmFiltro: FormGroup;

    nivelAtencion: NivelAtencion;
    sbcNivelAtencion: Subscription;

    constructor(
        private accountService: AccountService,
        private citaService: CitaService,
        private utilsService: UtilsService,
        private spinner: NgxSpinnerService,
        private usuarioService: UsuarioService,
        private router: Router,
        private importExportDataService: ImportExportDataService,
        private parametroSistemaService: ParametroSistemaService,
        private formBuilder: FormBuilder,
        private incidenciaService: IncidenciaService
    ) {
        this.nivelAtencion = new NivelAtencion();

        this.inicializarFormulario();
        this.usuarioActual = this.usuarioService.UsuarioActual;
        this.spinner.show();
        this.user = this.accountService.userValue;
        $('[id-elemento]').hide(); //ocultar paneles
        this.mostrarDatos();
        this.interval = setInterval(() => this.iniciaProcesosInterval(), 1000);
    }
    ngOnInit(): void {
      this.obtenerNivelAtencion();
    }

    ngOnDestroy(): void {
      this.sbcNivelAtencion?.unsubscribe();
    }

  inicializarFormulario(): void {
      this.frmFiltro = this.formBuilder.group({
        idSede: [0]
      });
    }
    obtenerParametros(): void {
      this.parametroSistemaService.obtenerById(7).subscribe(
        resultado => {
          this.tiempoActualizacionDashboard = resultado.response.valor;
        },
        error => {
          console.log('Error al obtener los parametros', error);
        }
      );
    }
    mostrarDatos() {
      const fecha = this.utilsService.formato_FechaUniversalSQL(new Date());
      const idSede = this.frmFiltro.controls.idSede.value;
      this.citaService.obtenerDashboard(fecha, idSede, this.usuarioActual.idperfil).subscribe(
        resultado => {
          if(resultado.elementosPermitidos.length > 0) {
            this.contadorMensajeActualizacion = this.tiempoActualizacionDashboard;
            for(var i = 0 ; i < resultado.elementosPermitidos.length; i++){
              const idElemento = resultado.elementosPermitidos[i].id;
              this.mostrarPaneles(idElemento, resultado);
            }
          }
          this.spinner.hide();
          this.contadorDatos = 0;
        },
        error => {
          console.log('Error al obtener los datos del dashboard', error);
          this.spinner.hide();
        }
      );
    }
    mostrarPaneles(idElemento: number, datos: any): void {
      $('[id-elemento=' + idElemento + ']').show(); //mostrar panel

      switch(idElemento) {
        case 1: {
          this.resumenCantidad = datos.resumenCantidad;
          break;
        }
        case 2: {
          this.ultimasAtendidas = datos.ultimasAtendidas;
          break;
        }
        case 3: {
          this.mostrarGraficoSemanal(datos.citasSemanal);
          break;
        }
        case 4: {
          this.mostrarGraficoAnual(datos.citasAnual);
          break;
        }
        case 5: {
          this.mostrarGraficoZonasMasAtendidas(datos.citasZonasAtendidas);
          break;
        }
        case 6: {
          this.mostrarGraficoMensual(datos);
          break;
        }
      }
    }

    iniciaProcesosInterval() {
      // mostrar fecha y hora
      const fechaHora = new Date();
      const horas = fechaHora.getHours();
      const minutos = fechaHora.getMinutes();
      const segundos = fechaHora.getSeconds();
      this.horaActual = String.prototype.concat( (horas < 10 ? '0' + horas.toString() : horas.toString()), ':', (minutos < 10 ? '0' + minutos.toString() : minutos.toString()), ':', (segundos < 10 ? '0' + segundos.toString() : segundos.toString()));

      //mostrar mensaje actualizacion
      if(this.contadorMensajeActualizacion > 0) {
        this.contadorMensajeActualizacion = this.contadorMensajeActualizacion - 1;
      } else {
        this.contadorMensajeActualizacion = this.tiempoActualizacionDashboard;
      }

      //mostrar datos
      if(this.contadorDatos >= this.tiempoActualizacionDashboard)
        this.mostrarDatos();

      this.contadorDatos = this.contadorDatos + 1;
    }
    mostrarPerfil(idCliente: number): void {
      this.router.navigate(['ClientePerfil/' + idCliente]).then();
    }
    mostrarGraficoSemanal(datos: any): void {
        this.cantidadCitasSemanal = datos.reduce((tot, arr) => { return tot + arr.value; }, 0);
        const chartc = AmCharts.makeChart('widget-line-chart', {
            "hideCredits":true,
            'type': 'serial',
            'addClassNames': true,
            'defs': {
              'filter': [{
                'x': '-50%',
                'y': '-50%',
                'width': '200%',
                'height': '200%',
                'id': 'blur',
                'feGaussianBlur': {
                  'in': 'SourceGraphic',
                  'stdDeviation': '30'
                }
              },
                {
                  'id': 'shadow',
                  'x': '-10%',
                  'y': '-10%',
                  'width': '120%',
                  'height': '120%',
                  'feOffset': {
                    'result': 'offOut',
                    'in': 'SourceAlpha',
                    'dx': '0',
                    'dy': '20'
                  },
                  'feGaussianBlur': {
                    'result': 'blurOut',
                    'in': 'offOut',
                    'stdDeviation': '10'
                  },
                  'feColorMatrix': {
                    'result': 'blurOut',
                    'type': 'matrix',
                    'values': '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .2 0'
                  },
                  'feBlend': {
                    'in': 'SourceGraphic',
                    'in2': 'blurOut',
                    'mode': 'normal'
                  }
                }
              ]
            },
            'fontSize': 15,
            'dataProvider': datos,
            'autoMarginOffset': 0,
            'marginRight': 0,
            'categoryField': 'day',
            'categoryAxis': {
              'color': '#fff',
              'gridAlpha': 0,
              'axisAlpha': 0,
              'lineAlpha': 0,
              'offset': -20,
              'inside': true,
            },
            'valueAxes': [{
              'fontSize': 0,
              'inside': true,
              'gridAlpha': 0,
              'axisAlpha': 0,
              'lineAlpha': 0,
              'minimum': 0,
              'maximum': 100,
            }],
            'chartCursor': {
              'valueLineEnabled': false,
              'valueLineBalloonEnabled': false,
              'cursorAlpha': 0,
              'zoomable': false,
              'valueZoomable': false,
              'cursorColor': '#fff',
              'categoryBalloonColor': '#51b4e6',
              'valueLineAlpha': 0
            },
            'graphs': [{
              'id': 'g1',
              'type': 'line',
              'valueField': 'value',
              'lineColor': '#ffffff',
              'lineAlpha': 1,
              'lineThickness': 3,
              'fillAlphas': 0,
              'showBalloon': true,
              'balloon': {
                'drop': true,
                'adjustBorderColor': false,
                'color': 'blue',
                'fillAlphas': 0.2,
                'bullet': 'round',
                'bulletBorderAlpha': 1,
                'bulletSize': 5,
                'hideBulletsCount': 50,
                'lineThickness': 2,
                'useLineColorForBulletBorder': true,
                'valueField': 'value',
                'balloonText': '<span style="font-size:18px;">[[value]]</span>'
              }
            }],
          });
        // $('g:has(> g[stroke="#3cabff"])').hide();
    }
    mostrarGraficoAnual(datos: any): void {
        const chart = AmCharts.makeChart('line-area2', {
            "hideCredits":true,
            'type': 'serial',
            'theme': 'light',
            'marginTop': 10,
            'marginRight': 0,
            'dataProvider': datos,
            'valueAxes': [{
              'axisAlpha': 0,
              'position': 'left'
            }],
            'graphs': [{
              'id': 'g1',
              'balloonText': '[[category]]<br><b><span style="font-size:14px;">[[value]]</span></b>',
              'bullet': 'round',
              'lineColor': '#1de9b6',
              'lineThickness': 3,
              'title': 'CONFIRMADAS',
              'negativeLineColor': '#1de9b6',
              'valueField': 'value'
            }, {
              'id': 'g2',
              'balloonText': '[[category]]<br><b><span style="font-size:14px;">[[value]]</span></b>',
              'bullet': 'round',
              'lineColor': '#10adf5',
              'lineThickness': 3,
              'title': 'ATENDIDAS',
              'negativeLineColor': '#10adf5',
              'valueField': 'value2'
            }],
            'chartCursor': {
              'cursorAlpha': 0,
              'valueLineEnabled': true,
              'valueLineBalloonEnabled': true,
              'valueLineAlpha': 0.3,
              'fullWidth': true
            },
            'categoryField': 'year',
            'categoryAxis': {
              'minorGridAlpha': 0,
              'minorGridEnabled': true,
              'gridAlpha': 0,
              'axisAlpha': 0,
              'lineAlpha': 0
            },
            'legend': {
              'useGraphSettings': true,
              'position': 'top'
            },
          });
    }
    mostrarGraficoMensual(datos: any): void {
      $('#titulo-mes-anio').html(datos.mes + ' ' + datos.anio);
      $('#dia-inicio-termino').html('Del ' + datos.diaInicioMes  + ' al ' +datos.diaTerminoMes);

      AmCharts.makeChart('bar-chart1', {
        'type': 'serial',
        'theme': 'light',
        "hideCredits":true,
        'dataProvider':datos.citasMensual,
        'valueAxes': [{
          'gridAlpha': 0,
          'axisAlpha': 0,
          'lineAlpha': 0,
          'fontSize': 0,
        }],
        'startDuration': 1,
        'graphs': [{
          'balloonText': '<b>[[category]]: [[value]]</b>',
          'labelPosition': 'top',
          'labelText': '[[value]]',
          'fillColorsField': 'color',
          'fillAlphas': 0.9,
          'lineAlpha': 0,
          'type': 'column',
          'valueField': 'value'
        }],
        'chartCursor': {
          'categoryBalloonEnabled': false,
          'cursorAlpha': 0,
          'zoomable': false
        },
        'categoryField': 'average',
        'categoryAxis': {
          'gridPosition': 'start',
          'gridAlpha': 0,
          'axisAlpha': 0,
          'lineAlpha': 0,
        }
      });
    }
    mostrarGraficoZonasMasAtendidas(datos: any): void {
      AmCharts.makeChart('bar-chart', {
        'type': 'serial',
        'theme': 'light',
        "hideCredits":true,
        'dataProvider':datos,
        'valueAxes': [{
          'gridAlpha': 0,
          'axisAlpha': 0,
          'lineAlpha': 0,
          'fontSize': 0,
        }],
        'startDuration': 1,
        'graphs': [{
          'balloonText': '<b>[[zonaCorporal]]: [[valor]]</b>',
          'labelPosition': 'top',
          'labelText': '[[valor]]',
          'fontSize': '8',
          'fillColorsField': 'color',
          'fillAlphas': 0.9,
          'lineAlpha': 0,
          'type': 'column',
          'valueField': 'valor',
          'columnWidth': 0.2,
        }],
        'chartCursor': {
          'categoryBalloonEnabled': false,
          'cursorAlpha': 0,
          'zoomable': true
        },
        'categoryField': 'zonaCorporal',
        'categoryAxis': {
          'fontSize': '8',
          'gridPosition': 'start',
          "labelRotation": 45,
          'gridAlpha': 0,
          'axisAlpha': 0,
          'lineAlpha': 0,
        }
      });
    }

    obtenerNivelAtencion(): void{
      this.sbcNivelAtencion = this.incidenciaService.obtenerNivelAtencion().subscribe((res) => {
        this.nivelAtencion = res;
      }, error => {
        console.log(error);
      });
    }
}

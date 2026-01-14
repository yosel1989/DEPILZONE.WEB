import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
pdfMake.vfs = pdfFonts.pdfMake.vfs;
import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CajaService } from '../../../shared/services/caja.service';
import { Usuario } from '../../../shared/models/usuario';
import { UsuarioService } from '../../../shared/services/usuario.service';
import { CurrencyMaskInputMode } from 'ngx-currency';
import { NgxSpinnerService } from 'ngx-spinner';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { GlobalConstants } from 'src/commons/global-constants';

@Component({
  selector: 'app-caja-cuadre',
  templateUrl: './caja-cuadre.component.html',
  styleUrls: ['./caja-cuadre.component.scss'],
  providers: [DatePipe]
})
export class CajaCuadreComponent implements OnInit {
  @Input() idCaja: number = 0;
  @Input() sede: string = '';
  @Input() caja: string = '';
  @Input() modal: NgbModalRef;

  rutaImageSpinner = GlobalConstants.gIconoSpinner;
  frmCajaCuadre: FormGroup;
  datosCuadre: any = [];
  usuarioActual: Usuario;
  options = { prefix: 'S/ ', thousands: '', decimal: '.', inputMode: CurrencyMaskInputMode.NATURAL }

  constructor(
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
    private cajaService: CajaService,
    private usuarioService: UsuarioService,
    private spinner: NgxSpinnerService,
    private utilsService: UtilsService
  ) { }

  ngOnInit(): void {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    this.inicializarFormulario();
    this.consultarTotales();
  }

  inicializarFormulario(): void {
    this.frmCajaCuadre = this.formBuilder.group({
        fechaCuadre: [new Date()],
        sedeCuadre: [this.sede],
        cajaCuadre: [this.caja],
        totalIngreso: [0.00],
        totalSaldoInicial: [0.00],
        totalGastoDia: [0.00],
        total: [0.00],
        usuario: [this.usuarioActual.nombre]
    });

    const date = new Date();
    this.frmCajaCuadre.patchValue({
      fechaCuadre:  this.datePipe.transform(date, 'yyyy-MM-dd'),
    });
  }
  consultarTotales(): void {
    this.spinner.show();
    this.cajaService.obtenerCuadreCaja(this.frmCajaCuadre.controls.fechaCuadre.value, this.idCaja).subscribe(
      resultado => {
        this.datosCuadre = resultado;
        this.frmCajaCuadre.patchValue({
          totalIngreso: this.datosCuadre.ingreso,
          totalGastoDia: this.datosCuadre.egreso,
          totalSaldoInicial: this.datosCuadre.saldoInicial,
          total: this.datosCuadre.total,
        });
        this.spinner.hide();
      },
      error => {
        console.log('Error al obtener el cuadre de caja', error);
        this.spinner.hide();
      }
    );
  }
  cerrarModal(): void {
    this.modal.close();
  }
  imprimirCuadre(): void {
    const documentDefinition = this.getTicketEstructura();
    pdfMake.createPdf(documentDefinition).print();

  }
  getTicketEstructura(): any {
    const lineaSeparacion = '------------------------------------------------------------------------------------------';
    const dd: any = {
      content: [
        { text: 'CUADRO DIARIO DE CAJA',       bold: true,   fontSize: 10,     margin: [0, 5, 0, 0],   alignment: 'center',    style: 'name'      },
        { text: lineaSeparacion,                            bold: false,  fontSize: 8,      margin: [0, 2, 0, 0],   alignment: 'center',    style: 'name'      },
        { 
          widths: [100, 50],
          columns : 
          [
                { text: 'FECHA:',      fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],   alignment: 'left' },
                { text: this.frmCajaCuadre.controls.fechaCuadre.value,  fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],     alignment: 'right' },
          ]
        },
        { 
          widths: [100, 50],
          columns : 
          [
                { text: 'SEDE:',       fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],     alignment: 'left' },
                { text: this.sede, fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],     alignment: 'right' },
          ]
        },
        { text: lineaSeparacion,                            bold: false,  fontSize: 8,      margin: [0, 2, 0, 0],   alignment: 'center',    style: 'name'      },
        { text: 'RESUMEN DEL DIA',       bold: true,   fontSize: 10,     margin: [0, 5, 0, 0],   alignment: 'center',    style: 'name'      },
        { text: lineaSeparacion,                            bold: false,  fontSize: 8,      margin: [0, 2, 0, 0],   alignment: 'center',    style: 'name'      },
        { columns : 
          [
                { text: 'INGRESO VENTA:',      fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],   alignment: 'left' },
                { text: 'S/',  fontSize: 8,  bold: false,  margin: [0, 2, 0, 0], alignment: 'right' },
                { text: this.datosCuadre.ingreso.toFixed(2).toString(),       fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],     alignment: 'right' },
          ]
        },
        { columns : 
          [
                { text: 'SALDO INICIAL:',  fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'left' },
                { text: 'S/',  fontSize: 8,  bold: false,  margin: [0, 2, 0, 0], alignment: 'right' },
                { text: this.datosCuadre.saldoInicial.toFixed(2).toString(),    fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'right' },
          ]
        },
        { columns : 
          [
                { text: 'GASTO DEL DIA:',  fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'left' },
                { text: 'S/',  fontSize: 8,  bold: false,  margin: [0, 2, 0, 0], alignment: 'right' },
                { text: this.datosCuadre.egreso.toFixed(2).toString(),    fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'right' },
          ]
        },
        { text: lineaSeparacion, bold: false,  fontSize: 8, margin: [0, 2, 0, 0],   alignment: 'center',    style: 'name'      },
        { columns : 
          [
                { text: 'TOTAL EFECTIVO:',  fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'left' },
                { text: 'S/',  fontSize: 8,  bold: false,  margin: [0, 2, 0, 0], alignment: 'right' },
                { text: this.datosCuadre.total.toFixed(2).toString(),    fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'right' },
          ]
        },
        { text: lineaSeparacion, bold: false,  fontSize: 8, margin: [0, 2, 0, 0],   alignment: 'center',    style: 'name'      },
        { columns : 
          [
                { text: 'USUARIO:',  fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'left' },
                { text: this.usuarioActual.nombre,    fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'right' },
          ]
        },
        { columns : 
          [
                { text: 'FECHA IMPRESIÓN:',  fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'left' },
                { text: this.utilsService.formato_FechaFullString(new Date(), '-', ':'),    fontSize: 8,  bold: true,   margin: [0, 2, 0, 0],      alignment: 'right' },
          ]
        }
      ],
      styles: {
        header: {
          fontSize: 8,
          bold: true,
          margin: [0, 0, 0, 10]
        },
        subheader: {
          fontSize: 8,
          bold: true,
          margin: [0, 10, 0, 5]
        },
        tableExample: {
          margin: [0, 0, 0, 0]
        },
        tableHeader: {
          bold: true,
          fontSize: 8,
          color: 'black',
          margin: [0, 0, 0, 0]
        },
        tableBody: {
          fontSize: 8,
          color: 'black',
          margin: [0, 0, 0, 0]
        },
        name: {
          fontSize: 8,
          bold: true,
          alignment: 'center',
          margin: [0, 20, 0, 10],
        }
      },
      defaultStyle: {
      },
      pageMargins: [5,5,5,0],
      pageSize: { height: 300,  width: 210  }
    }
    return dd;
  }
}

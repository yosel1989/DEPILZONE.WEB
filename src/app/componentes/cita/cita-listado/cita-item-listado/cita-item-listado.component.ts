import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AccionCita, CitaEstado } from '../../../../shared/enumeracion/enums';

@Component({
  selector: 'app-cita-item-listado',
  templateUrl: './cita-item-listado.component.html',
  styleUrls: ['./cita-item-listado.component.scss']
})
export class CitaItemListadoComponent implements OnInit {
  @Input() cita: any;
  constructor(
    private router: Router
  ) { }

  ngOnInit(): void {
  }

  citaSeleccionar(cita): void{
    $('[cita-id]').removeClass('selected');
    $('[cita-id= ' + cita.idCita +']').addClass('selected');
    $('#btnReprogramar1, #btnReprogramar2, #btnAtender1, #btnAtender2').show();

    cita.pagado ? $('#btnComprobante1, #btnComprobante2').hide() : $('#btnComprobante1, #btnComprobante2').show();
    cita.pagado ? $('#btnImpTicket1, #btnImpTicket2').show(): $('#btnImpTicket1, #btnImpTicket2').hide();

    if(cita.estado.toUpperCase() == CitaEstado[CitaEstado.ATENDIDA]){
      $('#btnReprogramar1, #btnReprogramar2, #btnAtender1, #btnAtender2').hide();
    }

  }

  obtenerImagenPaciente(idGenero: number): string {
    let rutaImagen = '';
    switch(idGenero) {
      case 1: {
        rutaImagen = '../../../../assets/images/avatar/avatar-m.png';
        break;
      }
      case 2: {
        rutaImagen = '../../../../assets/images/avatar/avatar-f.png';
        break;
      }
      case 3: {
        rutaImagen = '../../../../assets/images/avatar/avatar-t.png';
        break;
      }
      default: {
        rutaImagen = '../../../../assets/images/avatar/avatar-n.png';
        break;
      }
    }
    return rutaImagen;
  }

  mostrarPerfil(idCliente): void {
    this.router.navigate([]).then(result => {  window.open('ClientePerfil/' + idCliente, '_blank'); });
  }
}

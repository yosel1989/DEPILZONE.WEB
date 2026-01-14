import { Component, EventEmitter, Input, OnInit, Output, VERSION } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ZonaCorporalService } from 'src/app/shared/services/zona-corporal.service';

@Component({
  selector: 'app-zona-corporal-seleccionar',
  templateUrl: './zona-corporal-seleccionar.component.html',
  styleUrls: ['./zona-corporal-seleccionar.component.scss']
})
export class ZonaCorporalSeleccionarComponent implements OnInit {
  @Input() modal: NgbModalRef;
  @Input() zonasSeleccionadas: any;
  @Input() idGenero: number;
  @Output() eventoZonasSeleccionadas: EventEmitter<any[]> = new EventEmitter<any[]>();
  @Output() eventoZonasConcatenadas: EventEmitter<string> = new EventEmitter<string>();
  @Output() eventoIdsZonasConcatenadas: EventEmitter<string> = new EventEmitter<string>();


  @Input() idPromocion: number | null = null;
  listaZonaCorporal: any = [];
  textBuscar:string = "";
  frmZonaCorporalListado: FormGroup;
  name:string;
  selected_count:number = 0;
  tituloGenero: string = '';

  constructor(
    private zonaCorporalService: ZonaCorporalService,
  ) {
    this.name = `Angular! v${VERSION.full}`;
    this.getSeleccionadas();
  }

  ngOnInit(): void {
    this.tituloGenero = (this.idGenero == 0 ? '( TODOS )' : this.idGenero == 1 ? '( MASCULINO )' : '( FEMENINO )');
    this.zonaCorporalListado();
    this.inicializarFormulario();
  }
  inicializarFormulario(): void {
  }
  zonaCorporalListado(): void {

    if( !this.idPromocion ) {

      this.zonaCorporalService.zonaCorporalByGeneroListar(this.idGenero).subscribe(
        resultado => {
          //agregar propiedad 'seleccionado'
          resultado.forEach(element => {
            element.seleccionado = false;
          });

          //si tengo una lista de zonas seleccionadas, marcar los items coincidentes de la lista principal como seleccioados true
          if (this.zonasSeleccionadas.length > 0) {
            this.zonasSeleccionadas.forEach(elemento => {
              let zona = resultado.find(r => r.id == elemento.idZonaCorporal);
              if (zona != undefined)
                zona.seleccionado = true;
            });
          }
          this.selected_count = this.zonasSeleccionadas.length;

          this.listaZonaCorporal = resultado;
        },
        error => {
          console.log('Error al obtener el listado de Zonas Corporales', error);
        }
      );
    }else{

      this.zonaCorporalService.zonaCorporalByGeneroByPromocionListar(this.idGenero, this.idPromocion).subscribe(
        resultado => {
          //agregar propiedad 'seleccionado'
          resultado.forEach(element => {
            element.seleccionado = false;
          });

          //si tengo una lista de zonas seleccionadas, marcar los items coincidentes de la lista principal como seleccioados true
          if(this.zonasSeleccionadas.length > 0 ) {
            this.zonasSeleccionadas.forEach(elemento => {
              let zona = resultado.find(r => r.id == elemento.idZonaCorporal);
              if(zona != undefined)
                zona.seleccionado = true;
            });
          }
          this.selected_count = this.zonasSeleccionadas.length;

          this.listaZonaCorporal = resultado;
        },
        error => {
          console.log('Error al obtener el listado de Zonas Corporales', error);
        }
      );

    }
  }

  get f(): any {
    return this.frmZonaCorporalListado.controls;
  }

  // Getting Selected Games and Count
  getSeleccionadas(){
    const datos =  this.listaZonaCorporal.filter( s => { return s.seleccionado; });
    this.zonasSeleccionadas = [];
    datos.forEach(element => {
      this.zonasSeleccionadas.push({
        id: 0,
        idZonaCorporal: element.id,
        descripcion: element.descripcion,
        seleccionado: element.seleccionado
      });
    });
    this.selected_count = this.zonasSeleccionadas.length;
  }

  // Elimina todas las zonas seleccionadas
  eliminarSeleccionados(){
    this.textBuscar = "";
    this.listaZonaCorporal =  this.listaZonaCorporal.filter( g => {
          g.seleccionado = false;
          return true;
        });
    this.getSeleccionadas();
  }
  //Elimina una zona seleccionada
  eliminarZona(id:number){
    this.textBuscar = "";
    this.listaZonaCorporal =  this.listaZonaCorporal.filter( g => {
          if(g.id == id)
            g.seleccionado = false;
          return true;
        });
    this.getSeleccionadas();
  }
  limpiarFiltro(){
    this.textBuscar = "";
  }
  cerrarModal(): void {
    this.modal.close();
  }
  aceptarCambios(): void {
    this.getSeleccionadas();
    this.eventoZonasSeleccionadas.emit(this.zonasSeleccionadas);
    this.eventoZonasConcatenadas.emit(this.concatenarZonas(this.zonasSeleccionadas));
    this.eventoIdsZonasConcatenadas.emit(this.concatenarIdsZonas(this.zonasSeleccionadas));
    this.modal.close();
  }
  concatenarZonas(zonasSeleccionadas): string {
    let zonasConcatenas = '';
    zonasSeleccionadas.forEach(elemento => {
      zonasConcatenas += elemento.descripcion + ', ';
    })
    if(zonasConcatenas.length > 0 ) {
      zonasConcatenas = zonasConcatenas.substring(0, zonasConcatenas.length - 2) + '.';
    }
    return zonasConcatenas;
  }
  concatenarIdsZonas(zonasSeleccionadas): string {
    let zonasConcatenas = '';
    zonasSeleccionadas.forEach(elemento => {
      zonasConcatenas += elemento.idZonaCorporal + ',';
    })
    if(zonasConcatenas.length > 0 ) {
      zonasConcatenas = zonasConcatenas.substring(0, zonasConcatenas.length - 1);
    }
    return zonasConcatenas;
  }

}

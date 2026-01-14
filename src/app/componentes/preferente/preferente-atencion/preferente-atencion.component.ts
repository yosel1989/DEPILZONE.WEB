import { Component, OnInit, Input } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { EstadoService } from '../../../shared/services/estado.service';
import { PreferenteService } from '../../../shared/services/preferente.service';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { Preferente } from '../preferente.models';
import { Router } from '@angular/router';
import { ImportExportDataService } from '../../../shared/services/import-export-data.service';

@Component({
  selector: 'app-preferente-atencion',
  templateUrl: './preferente-atencion.component.html',
  styleUrls: ['./preferente-atencion.component.scss']
})
export class PreferenteAtencionComponent implements OnInit {
  frmAtencion: FormGroup;
  @Input() modal: NgbModalRef;
  @Input() idPreferente: number;
  maestroEstadoAtendido: any = [];

  constructor(
    private formBuilder: FormBuilder,
    private estadoService: EstadoService,
    private preferenteService: PreferenteService,
    private utilsService: UtilsService,
    private router: Router,
    private importExportDataService: ImportExportDataService
  ) { }

  ngOnInit(): void {
  this.inicializarFormulario();
  this.estadoAtendidoListar()
  }

  inicializarFormulario(): void {
    this.frmAtencion = this.formBuilder.group({
      estadoAtencion: [0],
      txtComentario: ['']
    });
  }
  cerrarModal(): void {
    this.modal.close();
  }
  preferenteAtendido(): void {
    const model = new Preferente();
    model.id = this.idPreferente;
    model.comentario = this.frmAtencion.controls.txtComentario.value;
    model.idEstadoAtencion = parseInt(this.frmAtencion.controls.estadoAtencion.value, 10);
    
    this.preferenteService.preferenteAtendido(model).subscribe(
      resultado => {
        if(resultado.exito) {
          this.utilsService.mostrarToast(resultado.mensaje, 'success');
          this.cerrarModal();

          //llevar los datos del preferente al cliente por medio de servicio
          let numero1 = '';
          let numero2 = '';
          if(resultado.response.preferenteTelefono != null ){
            const telefonos = resultado.response.preferenteTelefono;
            if(telefonos.length == 1) {
              numero1 = telefonos[0].numero.replaceAll(' ', '')
            }
            if(telefonos.length == 2) {
              numero1 = telefonos[0].numero.replaceAll(' ', '')
              numero2 = telefonos[1].numero.replaceAll(' ', '')
            }
          }
          const preferenteCliente = {
            nombres: resultado.response.nombres,
            apellidos: resultado.response.apellidos,
            email: resultado.response.email,
            numero1,
            numero2,
            medioContacto: resultado.response.idMedioContacto,
            direccion: resultado.response.direccion
          };
          this.importExportDataService.preferenteClienteExport(preferenteCliente);


          //mostrar ventana de listado de cliente.
          this.router.navigate(['Cliente', 0]).then(() => { });

        } else {
          this.utilsService.mostrarToast(resultado.mensaje, 'error');
        }
      },
      error => console.log('Error al actualizar el estado de atención del preferente', error)
    );
  }
  estadoAtendidoListar(): void{
    this.estadoService.obtenerEstadoByEntidad('Preferente2').subscribe(
      resultado => this.maestroEstadoAtendido = resultado,
      error => console.log('Error al obtener los estado de atención', error));
  }

}

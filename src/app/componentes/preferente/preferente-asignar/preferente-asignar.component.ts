import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Usuario } from 'src/app/shared/models/usuario';
import { UtilsService } from 'src/app/shared/services/funciones/utils.service';
import { PreferenteService } from 'src/app/shared/services/preferente.service';
import { UsuarioService } from '../../../shared/services/usuario.service';
import { SignalRService } from 'src/app/shared/services/signal-r.service';
import { GlobalConstants } from 'src/commons/global-constants';

@Component({
  selector: 'app-preferente-asignar',
  templateUrl: './preferente-asignar.component.html',
  styleUrls: ['./preferente-asignar.component.scss']
})
export class PreferenteAsignarComponent implements OnInit {
  @Input() listaMaestraTeleoperador: any[];
  @Input() id: number;
  @Input() listaTeleoperadorConfirmado: any[];
  @Input() modal: NgbModalRef; 
  frmAsignar: FormGroup;
  usuarioActual: Usuario;

  constructor(
    private utilsService: UtilsService,
    private formBuilder: FormBuilder,
    private preferenteService: PreferenteService,
    private usuarioService: UsuarioService,
  ) { }
  ngOnInit(): void {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    this.frmAsignar = this.formBuilder.group({
      asignarIdTeleoperadorAsignado: ['', Validators.required],
      asignarObservacion: ['']
    });
  }
  preferenteAsignar(): void{
    if (this.frmAsignar.invalid){
      this.utilsService.mostrarToast('Datos incompletos!!!', 'error');
      return;
    }
    this.preferenteService.preferenteAsignar(this.preferente).subscribe(resultado => this.utilsService.mostrarToast('Preferente reasignado!!!', 'info'));
    this.cerrarModal();
  }
  cerrarModal(): void { this.modal.close(); }

  get preferente(): any{
    const model = {
      id: this.id,
      idTeleoperador: parseInt(this.frmAsignar.value.asignarIdTeleoperadorAsignado, 10),
      preferenteObservacion : [
        {
          idPreferente: this.id,
          observacion: this.frmAsignar.value.asignarObservacion,
          usuarioRegistra: this.usuarioActual.nombre
        }
      ],
      usuarioEdita: this.usuarioActual.nombre
      };
    return model;
  }
  escanearTeleoperador(): void {
    GlobalConstants.gSignalService.preferenteEscanearTeleoperador().subscribe(
      resultado => 
      {
        console.log(resultado);
      }
    );
  }
}

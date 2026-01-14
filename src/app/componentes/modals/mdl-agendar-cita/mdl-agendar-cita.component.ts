import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {UsuarioService} from "../../../shared/services/usuario.service";
import {UtilsService} from "../../../shared/services/funciones/utils.service";
import {AuthService} from "../../../shared/services/auth.service";
import {ClienteService} from "../../../shared/services/cliente.service";
import {ActivatedRoute} from "@angular/router";
import { AccionCita } from 'src/app/shared/enumeracion/enums';

@Component({
    selector: 'app-mdl-agendar-cita',
    templateUrl: 'mdl-agendar-cita.component.html'
})
export class MdlAgendarCitaComponent implements OnInit, OnDestroy {

    @Input() idCliente: number = 0;
    AccionCita = AccionCita;

    constructor(
      private usuarioService: UsuarioService,
      private utilsService: UtilsService,
      private modal: NgbActiveModal,
      private auth: AuthService,
      private clientService: ClienteService,
      private activatedRoute: ActivatedRoute,
    ) {

    }

    ngOnInit(): void {

    }

    ngOnDestroy(): void {

    }

    cerrarModal( res: boolean = false ): void {
        this.modal.close(res);
    }

}

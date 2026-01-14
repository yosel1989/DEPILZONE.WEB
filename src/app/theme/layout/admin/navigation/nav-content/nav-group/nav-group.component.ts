import {Component, Input, OnInit} from '@angular/core';
import {NavigationItem} from '../../navigation';
import {Location} from '@angular/common';
import {DattaConfig} from '../../../../../../app-config';
import { UsuarioService } from '../../../../../../shared/services/usuario.service';
import { Usuario } from '../../../../../../shared/models/usuario';
import {AuthService} from "../../../../../../shared/services/auth.service";

@Component({
  selector: 'app-nav-group',
  templateUrl: './nav-group.component.html',
  styleUrls: ['./nav-group.component.scss']
})
export class NavGroupComponent implements OnInit {
  @Input() item: NavigationItem;
  public dattaConfig: any;
  public usuarioActual: Usuario;
  itemSalir: any;

  constructor(
    private location: Location,
    private usuarioService: UsuarioService,
    private authService: AuthService
  ) {
    this.dattaConfig = DattaConfig.config;

    this.itemSalir =
      {
        idMenu: 100,
        idPadre: 1,
        title: 'Salir',
        idMenuTipo: null,
        icon: 'fa fa-arrow-left',
        url: '/',
        id: 'Salir',
        visible: true,
        nivel: null,
        type: 'item',
        children: [],
        seleccionado: false
    };

  }

  Lock(){
    // localStorage.clear();
    // window.location.reload();
    this.authService.logout();
  }

  ngOnInit(): void {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    // at reload time active and trigger link
    let current_url = this.location.path();
    if (this.location['_baseHref']) {
      current_url = this.location['_baseHref'] + this.location.path();
    }
    const link = "a.nav-link[ href='" + current_url + "' ]";
    const ele = document.querySelector(link);
    if (ele !== null && ele !== undefined) {
      const parent = ele.parentElement;
      const up_parent = parent.parentElement.parentElement;
      const last_parent = up_parent.parentElement;
      if (parent.classList.contains('pcoded-hasmenu')) {
        if (this.dattaConfig['layout'] === 'vertical') {
          parent.classList.add('pcoded-trigger');
        }
        parent.classList.add('active');
      } else if(up_parent.classList.contains('pcoded-hasmenu')) {
        if (this.dattaConfig['layout'] === 'vertical') {
          up_parent.classList.add('pcoded-trigger');
        }
        up_parent.classList.add('active');
      } else if (last_parent.classList.contains('pcoded-hasmenu')) {
        if (this.dattaConfig['layout'] === 'vertical') {
          last_parent.classList.add('pcoded-trigger');
        }
        last_parent.classList.add('active');
      }
    }
  }
}

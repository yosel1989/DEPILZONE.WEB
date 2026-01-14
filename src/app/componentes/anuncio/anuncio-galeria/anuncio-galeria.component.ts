import { Component, OnInit } from '@angular/core';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { AnuncioService } from '../../../shared/services/anuncio.service';

@Component({
  selector: 'app-anuncio-galeria',
  templateUrl: './anuncio-galeria.component.html',
  styleUrls: ['./anuncio-galeria.component.scss']
})
export class AnuncioGaleriaComponent implements OnInit {
  modalAnuncioDatosRef: NgbModalRef;
  id = 0;
  anuncios = [];

  imagenVer : any;
  tituloVer: string;
  informacionVer: string;

  constructor(
    private utilsService: UtilsService,
    private anuncioService: AnuncioService,
  ) { }

  ngOnInit(): void {
    this.anuncioListar();
  }

  anuncioNuevo(modal: any): void {
    this.id = 0;
    this.modalAnuncioDatosRef = this.utilsService.abrirModal(modal, 'md');
    this.modalAnuncioDatosRef.result.then(result => this.anuncioListar());
  }

  anuncioListar(): void {
    this.anuncioService.obtener().subscribe(
      resultado => {
        return this.anuncios = resultado;
      });
  }

  anuncioEditar(modal: any): void{
    this.modalAnuncioDatosRef = this.utilsService.abrirModal(modal, 'md');
    this.modalAnuncioDatosRef.result.then(result => this.anuncioListar());
  }

  verAnuncio(modal: any, anuncio): void {
    this.imagenVer = anuncio.imagen;
    this.tituloVer = anuncio.titulo;
    this.informacionVer = anuncio.informacion;
    this.modalAnuncioDatosRef = this.utilsService.abrirModal(modal, 'xl');
  }
}
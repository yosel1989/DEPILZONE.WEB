import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {UtilsService} from 'src/app/shared/services/funciones/utils.service';
import {PromocionService} from 'src/app/shared/services/promocion.services';
import {PriceBlock, PromotionDetail, PromotionTemplate} from "../../../../shared/interfaces/promotion";
import {Observable} from "rxjs/Observable";
import {FormControl} from '@angular/forms';
import {map, startWith} from "rxjs/operators";
import {Subscription, Subject} from "rxjs";
import {NgbAccordion} from "@ng-bootstrap/ng-bootstrap";
import {Select2OptionData} from "ng-select2";
import {PromocionCategoriaService} from "../../../../shared/services/promocion-categoria.service";
import { PromocionCategoria } from 'src/app/shared/models/promocion';

@Component({
  selector: 'app-promocion-vista',
  templateUrl: './promocion-vista.component.html',
  styleUrls: ['./promocion-vista.component.scss']
})
export class PromocionVistaComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('acc') acc !: NgbAccordion;

  active = 0;
  promociones = [];

  promocionDetalles = [];
  promocionDetallesHombre = [];
  promocionDetallesMujer = [];

  promocionPlantillas = [];
  promocionCondicionado: any;

  columnasPrecioBloque = [];

  // Interfaces
  filtrarZona = new FormControl();

  _promocioneDetalles: PromotionDetail[] = [];
  _promocioneDetallesHombre: PromotionDetail[] = [];
  _promocionesDetallesMujer: PromotionDetail[] = [];

  _promocionDetallesHombreFilter: Observable<PromotionDetail[]>;
  _promocionDetallesMujerFilter: Observable<PromotionDetail[]>;

  _promocionPlantillas: PromotionTemplate[];

  // Subscripciones
  subscriptionPromociones: Subscription;
  subscriptionCondicionado: Subscription;
  subscriptionPlantilla: Subscription;
  subscriptionObtenerDetalle: Subscription;

  // Loadings
  loadingCondicionado = true;

  categoria = new FormControl(null);
  dataCategoria: Array<Select2OptionData>;
  options = {
    width: '100%',
    theme: "classic",
    placeholder: '--Seleccionar--',
    containerCssClass: "form-control", // For Select2 v4.0
    selectionCssClass: "select2--small", // For Select2 v4.1
    // dropdownCssClass: "select2--small",
  }

  constructor(
    private promocionService: PromocionService,
    private utilsService: UtilsService,
    private promocionCategoriaService: PromocionCategoriaService
  ) {
    this._promocionPlantillas = [];
  }

  ngOnInit(): void {

    // this.obtenerPromociones();
    this.obtenerCategorias();

    this._promocionDetallesHombreFilter = this.filtrarZona.valueChanges.pipe(
      startWith(''),
      map(value => this._filterDetallesHombre(value))
    );

    this._promocionDetallesMujerFilter = this.filtrarZona.valueChanges.pipe(
      startWith(''),
      map(value => this._filterDetallesMujer(value))
    );

    this.categoria.valueChanges.subscribe((res) => {
      this.obtenerPromocionesPorCategoria(parseInt(res, 10));
    });

    //console.log('mobile', this.isMobile());
  }

  ngAfterViewInit(): void {
  }

  ngOnDestroy(): void {
    if (this.subscriptionPromociones){ this.subscriptionPromociones.unsubscribe(); }
    if (this.subscriptionCondicionado){ this.subscriptionCondicionado.unsubscribe(); }
    if (this.subscriptionPlantilla){ this.subscriptionPlantilla.unsubscribe(); }
  }

  obtenerPromociones(): void {
    this.subscriptionPromociones = this.promocionService.obtener(1).subscribe(
      resultado => {
        this.promociones = resultado;
        if(this.promociones.length > 0) {
          this.obtenerPromocionDetalle(this.promociones[0].idPromocion);
          // this.acc?.collapseAll();
        }
      }
    );
  }

  obtenerPromocionesPorCategoria(idCategoria: number): void {
    this.subscriptionPromociones = this.promocionService.obtenerByCategoria(idCategoria).subscribe(
      (resultado: any[]) => {
        this.promociones = resultado;
        if(this.promociones.length > 0) {
          this.obtenerPromocionDetalle(this.promociones[0].idPromocion);
          // this.acc?.collapseAll();
        }else{
          this.obtenerPromocionDetalle(0);
        }
      }
    );
  }

  obtenerCategorias(): void{
    this.promocionCategoriaService.listar().subscribe((res: PromocionCategoria[]) => {
      this.dataCategoria = res.map((x) => {
        return {
          id: x.id.toString(),
          text:x.nombre
        };
      });
      if(res.length){ this.obtenerPromocionesPorCategoria(res[0].id); }
      else{ this.obtenerPromocionesPorCategoria(0); }
    });
  }

  obtenerPromocionDetalle(idPromocion: number): void {


    this.filtrarZona.setValue('');

    this.subscriptionObtenerDetalle = this.promocionService.obtenerDetalle(idPromocion).subscribe(
      (resultado: any[]) => {

        // console.log('resultado',resultado);

        if(resultado.length > 0) {
          this.promocionDetalles = resultado;
          this.promocionDetallesHombre = this.promocionDetalles.filter(x => x.idGenero == 1);
          this.promocionDetallesMujer = this.promocionDetalles.filter(x => x.idGenero == 2);
          this.columnasPrecioBloque = this.promocionDetalles[0].precioBloques;

          this._promocioneDetallesHombre = this.filtrarPorGenero( this.promocionDetalles, 1 );
          this._promocionesDetallesMujer = this.filtrarPorGenero( this.promocionDetalles, 2 );

          this.filtrarZona.setValue('');

        } else {
          this.utilsService.mostrarToast('No hay datos para mostrar', 'warning');
          this.promocionDetalles = [];
          this.promocionDetallesHombre = [];
          this.promocionDetallesMujer = [];
          this.columnasPrecioBloque = [];
          this.promocionCondicionado = null;
          this._promocioneDetallesHombre = this.filtrarPorGenero( this.promocionDetalles, 1 );
          this._promocionesDetallesMujer = this.filtrarPorGenero( this.promocionDetalles, 2 );
          this.filtrarZona.setValue('');
        }

      }
    );

    this.loadingCondicionado = true;
    this.subscriptionCondicionado = this.promocionService.obtenerCondicionado(idPromocion).subscribe(
      resultado => {
        this.promocionCondicionado = resultado;

      }, err => { }, () => {
        this.loadingCondicionado = false;
      }
    );

    this.subscriptionPlantilla = this.promocionService.obtenerPlantilla(idPromocion).subscribe(
      (resultado) => {
        this.promocionPlantillas = resultado;

        resultado.forEach((item) => {
          const plantilla: PromotionTemplate = {
            idPromotionPrice: item['idPromocionPrecio'],
            idPromotionZone: item['idPromocionZona'],
            idPromotionBlock: item['idPromocionBloque'],
            price: item['precio'],
            template: item['plantilla'],
            descriptionBlock: item['descripcionBloque']
          }
          this._promocionPlantillas.push(plantilla);
        });
        // console.log(this._promocionPlantillas);
      }, err => {}, () => { /* console.log('plantillas', this._promocionPlantillas); */ }
    );

  }

  copyToClipboard(texto: string): void{
    const el = document.createElement('textarea');
    el.value = texto;
    el.setAttribute('readonly', '');
    el.style.position = 'absolute';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    this.utilsService.mostrarToast('plantilla copiada', 'success');
  };

  clickPlantilla(event: any, idPromocionZona: number): void {

    const indexCell = event.target.parentElement.cellIndex;
    const headerBloque = event.target.parentElement.offsetParent.tHead.firstElementChild.cells[indexCell].textContent;
    const plantilla = this._promocionPlantillas.find(x => x.idPromotionZone == idPromocionZona && x.descriptionBlock == headerBloque);

    this.copyToClipboard(plantilla.template == '' ? ' ' : plantilla.template);
  }

  getHeader(event: any): string{
    const indexCell = event.target.parentElement.cellIndex;
    return event.target.parentElement.offsetParent.tHead.firstElementChild.cells[indexCell].textContent;
  }

  onClickTemplate($event: any, idPromocionZona: number): void {
    const header = this.getHeader($event);
    const plantilla = this._promocionPlantillas.find(x => x.idPromotionZone === idPromocionZona && x.descriptionBlock === header);
    if(plantilla){
      this.copyToClipboard(plantilla.template == '' ? ' ' : plantilla.template);
      // console.log(plantilla.template)
    }
  }


  filtrarPorGenero( detalles: any[], typeGender: number  ): PromotionDetail[] {
    const collection: PromotionDetail[] = [];

    detalles.forEach( (detalle: object) => {


        if( detalle['idGenero'] === typeGender ){
          // console.log(detalle,typeGender);

          const priceBlocks = detalle['precioBloques'];
          const priceBlockCollection: PriceBlock[] = [];

          priceBlocks.forEach((p) => {
            const price: PriceBlock = {
              columName: p['columnaBloque'],
              price: p['precioBloque']
            }
            priceBlockCollection.push( price );
          });

          const d: PromotionDetail ={
            idPromotion: detalle['idPromocionZona'],
            idGender: detalle['idGenero'],
            price: detalle['precioBase'],
            zone: detalle['zonaCorporal'],
            priceBlocks: priceBlockCollection
          };
          collection.push( d );

        }

    });

    return collection;
  }

  private _filterDetallesHombre(value: string): PromotionDetail[] {
    const filterValue = value.toLowerCase();

    return this._promocioneDetallesHombre.filter( detail => detail.zone.toLowerCase().includes(filterValue));
  }

  private _filterDetallesMujer(value: string): PromotionDetail[] {
    const filterValue = value.toLowerCase();

    return this._promocionesDetallesMujer.filter( detail => detail.zone.toLowerCase().includes(filterValue));
  }

  isMobile(): boolean {
    return window.innerWidth < 768 ;
  }

}

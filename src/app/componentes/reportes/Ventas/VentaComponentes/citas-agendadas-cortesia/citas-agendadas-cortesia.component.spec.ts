import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CitasAgendadasComponent } from './ventas-rango.component';

describe('VentasRangoComponent', () => {
  let component: CitasAgendadasComponent;
  let fixture: ComponentFixture<CitasAgendadasComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CitasAgendadasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CitasAgendadasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

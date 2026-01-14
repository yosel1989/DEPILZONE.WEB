import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DuotoneComponent } from './spinner.component';

describe('SpinnerComponent', () => {
  let component: DuotoneComponent;
  let fixture: ComponentFixture<DuotoneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DuotoneComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DuotoneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistoricoPesagemComponent } from './historico-pesagem.component';

describe('HistoricoPesagemComponent', () => {
  let component: HistoricoPesagemComponent;
  let fixture: ComponentFixture<HistoricoPesagemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HistoricoPesagemComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HistoricoPesagemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

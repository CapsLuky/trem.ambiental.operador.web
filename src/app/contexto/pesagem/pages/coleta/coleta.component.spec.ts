import { ColetaModule } from '../../modules/coleta.module';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColetaComponent } from './coleta.component';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('ColetaComponent', () => {
  let component: ColetaComponent;
  let fixture: ComponentFixture<ColetaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [RouterTestingModule, NzModalModule, NoopAnimationsModule, ColetaModule],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ColetaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('previews kg and clears points when a weight is removed', () => {
    component.reciclavelSelecionado = {id: 1, nome: 'PET', ponto: 20};
    component.peso = 5;
    component.onPesoKeyUp();
    expect(component.pontos).toBe(100);
    component.peso = 0;
    component.onPesoKeyUp();
    expect(component.pontos).toBe(0);
  });

  it('rotates the operation identifier for the next weighing', () => {
    const previous = component.operation;
    component.reset();
    expect(component.operation).not.toBe(previous);
  });
});

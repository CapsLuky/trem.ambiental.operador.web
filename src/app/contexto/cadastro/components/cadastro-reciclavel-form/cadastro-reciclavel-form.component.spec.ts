import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CadastroReciclavelFormComponent } from './cadastro-reciclavel-form.component';

describe('CadastroReciclavelFormComponent', () => {
  let component: CadastroReciclavelFormComponent;
  let fixture: ComponentFixture<CadastroReciclavelFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CadastroReciclavelFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CadastroReciclavelFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

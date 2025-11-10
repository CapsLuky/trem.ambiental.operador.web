import { TestBed } from '@angular/core/testing';

import { RotaGuardService } from './rota-guard.service';

describe('RotaGuardService', () => {
  let service: RotaGuardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RotaGuardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

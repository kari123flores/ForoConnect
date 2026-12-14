import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree,
  provideRouter
} from '@angular/router';

import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {

  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(() => {

    authService = jasmine.createSpyObj(
      'AuthService',
      ['estaAutenticado']
    );

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authService
        }
      ]
    });

    router = TestBed.inject(Router);
  });

  function ejecutarGuard() {
    return TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        { url: '/foro' } as RouterStateSnapshot
      )
    );
  }

  it('Debe crear el guard', () => {
    expect(authGuard).toBeTruthy();
  });

  it('Debe permitir acceso a usuarios autenticados', () => {

    authService.estaAutenticado.and.returnValue(true);

    const resultado = ejecutarGuard();

    expect(resultado).toBeTrue();
  });

  it('Debe redirigir al login sin sesion activa', () => {

    authService.estaAutenticado.and.returnValue(false);

    const resultado = ejecutarGuard();

    expect(resultado instanceof UrlTree).toBeTrue();

    expect(
      router.serializeUrl(resultado as UrlTree)
    ).toBe('/login');
  });

  it('Debe comprobar el estado de autenticacion', () => {

    authService.estaAutenticado.and.returnValue(true);

    ejecutarGuard();

    expect(authService.estaAutenticado)
      .toHaveBeenCalledTimes(1);
  });

  it('Debe impedir el acceso despues de cerrar sesion', () => {

    authService.estaAutenticado.and.returnValue(true);

    expect(ejecutarGuard()).toBeTrue();

    authService.estaAutenticado.and.returnValue(false);

    const resultado = ejecutarGuard();

    expect(
      router.serializeUrl(resultado as UrlTree)
    ).toBe('/login');
  });

});
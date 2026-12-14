import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { PerfilComponent } from './perfil.component';
import { AuthService, Usuario } from '../../services/auth.service';

describe('PerfilComponent', () => {

  let component: PerfilComponent;
  let fixture: ComponentFixture<PerfilComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  const usuarioDemo: Usuario = {
    id: 61,
    nombre: 'Administrador ForoConnect',
    correo: 'admin.demo@foroconnect.cl',
    rol: 'ADMIN'
  };

  beforeEach(async () => {

    authService = jasmine.createSpyObj(
      'AuthService',
      [
        'obtenerUsuarioActual',
        'actualizarPerfilApi',
        'cerrarSesion'
      ]
    );

    authService.obtenerUsuarioActual.and.returnValue({
      ...usuarioDemo
    });

    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authService
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);

    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(PerfilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function completarFormulario(): void {
    component.perfilForm.setValue({
      nombre: 'Administrador Actualizado',
      correo: 'actualizado@foroconnect.cl'
    });
  }

  it('Debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('Debe cargar los datos del usuario actual', () => {
    expect(component.usuario).toEqual(usuarioDemo);

    expect(component.perfilForm.value).toEqual({
      nombre: usuarioDemo.nombre,
      correo: usuarioDemo.correo
    });
  });

  it('Debe redirigir al login si no existe sesion', () => {

    authService.obtenerUsuarioActual.and.returnValue(null);

    const nuevaFixture =
      TestBed.createComponent(PerfilComponent);

    const nuevoComponente = nuevaFixture.componentInstance;

    expect(nuevoComponente.usuario).toBeNull();

    expect(nuevoComponente.perfilForm.value).toEqual({
      nombre: '',
      correo: ''
    });

    expect(router.navigate)
      .toHaveBeenCalledWith(['/login']);

    nuevaFixture.destroy();
  });

  it('Debe validar el nombre obligatorio', () => {
    const nombre = component.perfilForm.get('nombre');

    nombre?.setValue('');

    expect(nombre?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar nombres demasiado cortos', () => {
    const nombre = component.perfilForm.get('nombre');

    nombre?.setValue('AB');

    expect(nombre?.hasError('minlength')).toBeTrue();
  });

  it('Debe validar el correo obligatorio', () => {
    const correo = component.perfilForm.get('correo');

    correo?.setValue('');

    expect(correo?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar correos invalidos', () => {
    const correo = component.perfilForm.get('correo');

    correo?.setValue('correo-invalido');

    expect(correo?.hasError('email')).toBeTrue();
  });

  it('Debe aceptar un formulario valido', () => {
    completarFormulario();

    expect(component.perfilForm.valid).toBeTrue();
  });

  it('Debe impedir guardar un formulario invalido', () => {

    component.perfilForm.get('nombre')?.setValue('');

    component.guardarCambios();

    expect(component.guardado).toBeFalse();

    expect(component.mensaje).toBe(
      'Revisa los datos ingresados.'
    );

    expect(authService.actualizarPerfilApi)
      .not.toHaveBeenCalled();

    expect(component.perfilForm.touched).toBeTrue();
  });

  it('Debe actualizar correctamente el perfil', () => {

    completarFormulario();

    const actualizado: Usuario = {
      ...usuarioDemo,
      nombre: 'Administrador Actualizado',
      correo: 'actualizado@foroconnect.cl'
    };

    authService.actualizarPerfilApi.and.returnValue(
      of(actualizado)
    );

    component.guardarCambios();

    expect(authService.actualizarPerfilApi)
      .toHaveBeenCalledWith(
        actualizado.nombre,
        actualizado.correo
      );

    expect(component.usuario).toEqual(actualizado);
    expect(component.guardado).toBeTrue();

    expect(component.mensaje).toBe(
      'Perfil actualizado correctamente.'
    );
  });

  it('Debe normalizar el nombre y correo', () => {

    component.perfilForm.setValue({
      nombre: '  Administrador Actualizado  ',
      correo: 'ACTUALIZADO@FOROCONNECT.CL'
    });

    authService.actualizarPerfilApi.and.returnValue(
      of(usuarioDemo)
    );

    component.guardarCambios();

    expect(authService.actualizarPerfilApi)
      .toHaveBeenCalledWith(
        'Administrador Actualizado',
        'actualizado@foroconnect.cl'
      );
  });

  it('Debe manejar correos duplicados', () => {

    completarFormulario();

    authService.actualizarPerfilApi.and.returnValue(
      throwError(() => ({
        status: 400,
        error: {
          error: 'El correo ya está registrado'
        }
      }))
    );

    component.guardarCambios();

    expect(component.guardado).toBeFalse();

    expect(component.mensaje).toBe(
      'El correo ya está registrado'
    );
  });

  it('Debe cerrar sesion ante un error 401', () => {

    completarFormulario();

    authService.actualizarPerfilApi.and.returnValue(
      throwError(() => ({
        status: 401
      }))
    );

    component.guardarCambios();

    expect(component.guardado).toBeFalse();

    expect(authService.cerrarSesion)
      .toHaveBeenCalled();

    expect(router.navigate)
      .toHaveBeenCalledWith(['/login']);
  });

  it('Debe manejar errores del servidor', () => {

    completarFormulario();

    authService.actualizarPerfilApi.and.returnValue(
      throwError(() => ({
        status: 500
      }))
    );

    component.guardarCambios();

    expect(component.guardado).toBeFalse();

    expect(component.mensaje).toBe(
      'No se pudo actualizar el perfil.'
    );
  });

});
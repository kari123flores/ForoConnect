import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecuperarPasswordComponent } from './recuperar-password.component';

describe('RecuperarPasswordComponent', () => {

  let component: RecuperarPasswordComponent;
  let fixture: ComponentFixture<RecuperarPasswordComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [RecuperarPasswordComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(
      RecuperarPasswordComponent
    );

    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('Debe iniciar con el formulario vacio', () => {
    expect(component.recuperarForm.value).toEqual({
      correo: ''
    });

    expect(component.recuperarForm.invalid).toBeTrue();
    expect(component.enviado).toBeFalse();
    expect(component.mensaje).toBe('');
  });

  it('Debe validar el correo obligatorio', () => {

    const correo = component.recuperarForm.get('correo');

    correo?.setValue('');

    expect(correo?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar correos invalidos', () => {

    const correo = component.recuperarForm.get('correo');

    correo?.setValue('correo-invalido');

    expect(correo?.hasError('email')).toBeTrue();
  });

  it('Debe aceptar un correo valido', () => {

    component.recuperarForm.get('correo')
      ?.setValue('usuario@foroconnect.cl');

    expect(component.recuperarForm.valid).toBeTrue();
  });

  it('Debe impedir recuperar con formulario vacio', () => {

    component.recuperar();

    expect(component.enviado).toBeFalse();

    expect(component.mensaje).toBe(
      'Ingresa un correo electrónico válido.'
    );

    expect(component.recuperarForm.touched).toBeTrue();
  });

  it('Debe impedir recuperar con correo invalido', () => {

    component.recuperarForm.get('correo')
      ?.setValue('correo-invalido');

    component.recuperar();

    expect(component.enviado).toBeFalse();

    expect(component.mensaje).toBe(
      'Ingresa un correo electrónico válido.'
    );
  });

  it('Debe procesar una solicitud de recuperacion simulada', () => {

    component.recuperarForm.get('correo')
      ?.setValue('usuario@foroconnect.cl');

    component.recuperar();

    expect(component.enviado).toBeTrue();

    expect(component.mensaje).toBe(
      'Solicitud de recuperación simulada correctamente.'
    );
  });

  it('Debe restablecer el estado ante una solicitud invalida', () => {

    component.recuperarForm.get('correo')
      ?.setValue('usuario@foroconnect.cl');

    component.recuperar();

    expect(component.enviado).toBeTrue();

    component.recuperarForm.get('correo')
      ?.setValue('');

    component.recuperar();

    expect(component.enviado).toBeFalse();

    expect(component.mensaje).toBe(
      'Ingresa un correo electrónico válido.'
    );
  });

});
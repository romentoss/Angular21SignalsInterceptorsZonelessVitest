# Angular21 - Dog Breed Explorer

Una aplicacion Angular 21 que demuestra el uso de **Standalone Components**, **Signals + Zoneless**, **Reactive Forms**, **Http Interceptors** y peticiones a una API externa.

## Tecnologias

- Angular 21 (standalone components)
- Signals + Zoneless (sin Zone.js)
- Reactive Forms
- HttpInterceptor para autenticacion API
- Vitest para testing
- API de [api-ninjas.com](https://api-ninjas.com/api) para datos de perros

## Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   └── dog-search/
│   │       ├── dog-search.component.ts     # Componente principal
│   │       └── dog-search.component.spec.ts # Tests
│   ├── interceptors/
│   │   └── api-ninja.interceptor.ts      # Anade API key automaticamente
│   ├── services/
│   │   ├── dog.service.ts               # Servicio con API calls
│   │   └── dog.service.spec.ts          # Tests del servicio
│   ├── app.config.ts                  # Zoneless + providers
│   └── app.ts                         # Componente raiz
├── environments/
│   └── environment.ts                  # Generado desde .env (IGNORADO por git)
├── test-setup.ts                      # Setup de Vitest
└── vitest.config.ts                   # Configuracion de tests

.env                                   # Tu API key (NO se sube a GitHub)
.env.example                           # Plantilla segura para copiar
vitest.config.ts                       # Configuracion de Vitest
```

## Configuracion

### 1. Obtener API Key

1. Ve a [api-ninjas.com](https://api-ninjas.com/api)
2. Registrate gratis
3. Copia tu API key

### 2. Instalar y configurar

```bash
# Clonar repo
npm install

# Crear archivo .env con tu API key
cp .env.example .env
# Edita .env y cambia your_api_key_here por tu key real

# Generar environment.ts desde .env
node scripts/generate-env.js

# Correr la app
npm start
```

Abre [http://localhost:4200](http://localhost:4200)

## Scripts Disponibles

```bash
npm start          # Correr la app en desarrollo
npm run build     # Build de produccion
npm test           # Correr tests una vez
npm run test:watch # Tests en modo watch
```

## Testing con Vitest

### Archivos de tests

- `src/app/services/dog.service.spec.ts` - Tests del servicio (3 tests)
- `src/app/components/dog-search/dog-search.component.spec.ts` - Tests del componente (8 tests)

### Ejemplo de test con Signals

```typescript
import { signal, computed } from '@angular/core';

it('should update loading state', () => {
  const loading = signal(false);

  loading.set(true);
  expect(loading()).toBe(true);

  loading.set(false);
  expect(loading()).toBe(false);
});

it('should work with computed signals', () => {
  const count = signal(5);
  const doubled = computed(() => count() * 2);

  expect(doubled()).toBe(10);
});
```

### Correr tests

```bash
npm test        # Una vez
npm run test:watch  # Modo watch (se re-ejecutan al guardar)
```

## Conceptos Clave Demonstrados

### 1. Standalone Components

Los componentes son auto-contenidos - no necesitan NgModule:

```typescript
@Component({
  selector: 'app-dog-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `...`
})
export class DogSearchComponent {}
```

### 2. Signals + Zoneless

Sin Zone.js, Angular detecta cambios via Signals:

```typescript
// Estado reactivo
loading = signal(false);

// Modificar
loading.set(true);

// Leer (como funcion)
loading(); // false
```

### 3. HttpInterceptor

Centraliza la autenticacion - anyade API key automaticamente:

```typescript
export const apiNinjaInterceptor: HttpInterceptorFn = (req, next) => {
  const clonedReq = req.clone({
    setHeaders: { 'X-Api-Key': environment.apiNinjasKey }
  });
  return next(clonedReq);
};
```

## Build

```bash
npm run build
```

Los archivos compilados estaran en `dist/`.

## Importante

- **NUNCA** subas el archivo `.env` a GitHub - ya esta ignorado en `.gitignore`
- El archivo `.env.example` es seguro subirlo (contiene solo `your_api_key_here`)
- El archivo `src/environments/environment.ts` se genera automaticamente y esta ignorado
- Cualquier persona que clone el repo debe:
  1. Copiar `.env.example` a `.env`
  2. Poner su propia API key
  3. Correr `node scripts/generate-env.js`